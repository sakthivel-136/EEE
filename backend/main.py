import os
import json
import math
from datetime import datetime
from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="IGGI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup Gemini Keys
GEMINI_KEYS = [
    "AIzaSyAmF1b_ZsHvAk0ziAxL-bLfQ1UANgp6NOQ",
    os.getenv("GEMINI_API_KEY", "").strip()
]
GEMINI_KEYS = [k for k in GEMINI_KEYS if k]
# Setup Supabase
supabase_url = os.getenv("SUPABASE_URL", "").strip()
supabase_key = os.getenv("SUPABASE_KEY", "").strip()
if supabase_url and supabase_key:
    try:
        supabase: Client = create_client(supabase_url, supabase_key)
    except Exception as e:
        print(f"Supabase connection error: {e}")
        supabase = None
else:
    supabase = None

MASTER_PROMPT = """
ACT AS AN EXPERT ENERGY DATA SCIENTIST for the Indian Power Grid. It is {date}.

Provide a highly detailed, research-grade dataset of India's power grid. 
CRITICAL DATA GROUNDING INSTRUCTIONS:
India's total installed capacity is roughly 440,000 MW, but daily real-time production fluctuates around 200,000 MW to 250,000 MW depending on load. 
- You MUST ensure the 'total_usage' you generate is realistic for the current time of day in India (approx 210,000 MW to 240,000 MW). 
- You MUST ensure the national stats (solar, wind, etc.) sum up to roughly equal the usage + minor exports. India typically exports a very small amount (e.g. 500 - 3000 MW).
- The export countries must strictly be realistic (Nepal, Bangladesh, Bhutan). Do not invent false large exports.

1. National Stats (MW): Generate realistic, accurate current production values for Solar, Wind, Hydro, Nuclear, Biomass, and Thermal (Coal/Gas/Lignite).
2. Grid Usage: Total current demand/usage in MW. Also provide export_countries as a list of names of the countries receiving power exports.
3. Power Plant Pins: A massive list of exactly 65 power plants across India. 
   CRITICAL REQUIREMENT: You MUST include ALL types of plants extensively. 
   CRITICAL LOCATION GROUNDING: Spread these 65 plants widely across the entire country (North, South, East, West). Do not cluster them all in one state.
   For each plant, provide:
   - name: Official name (e.g., 'Kudankulam Nuclear Power Plant', 'Kamuthi Solar Power Project')
   - type: Strictly one of [Solar, Wind, Hydro, Thermal, Nuclear, Biomass]
   - coords: [lat, lng] (Extremely precise geographical coordinates for the exact facility location)
   - district: The exact district the plant is located in
   - state: The state name
   - capacity_mw: Total installed capacity in MW (must be accurate for research purposes)
   - current_prod_mw: Estimated real-time production today in MW (based on typical utilization rates).

4. Research Insight: A technical insight about grid frequency, carbon intensity, exporting trends, or a significant plant's role in today's grid.

Format: Return strictly in JSON.
{{
    "date": "{iso_date}",
    "total_usage": 0,
    "total_production": 0,
    "net_export": 0,
    "export_countries": ["String"],
    "national": {{ "solar": 0, "wind": 0, "hydro": 0, "nuclear": 0, "thermal": 0, "biomass": 0 }},
    "plants": [
        {{ 
            "name": "String", "type": "String", "coords": [0.0, 0.0], 
            "district": "String", "state": "String", 
            "capacity_mw": 0, "current_prod_mw": 0 
        }}
    ],
    "insight": "String"
}}
"""

import random
import asyncio

current_key_idx = 0

@app.get("/")
async def root():
    return {"status": "NEXUS IGGI Backend is running", "endpoints": ["/fetch-data", "/latest"]}

@app.get("/fetch-data")
async def fetch_energy_data():
    global current_key_idx
    if not GEMINI_KEYS or not supabase:
        return {"error": "API Keys or Supabase credentials missing"}
        
    today = datetime.now().strftime("%B %d, %Y")
    iso_today = datetime.now().isoformat()
    record_date = iso_today[:10]
    
    # Check for existing data for today to save API calls
    try:
        existing = supabase.table("energy_data").select("stats").eq("record_date", record_date).execute()
        if existing.data:
            return existing.data[0]["stats"]
    except Exception as e:
        print(f"Cache check failed: {e}")

    prompt = MASTER_PROMPT.format(date=today, iso_date=iso_today)
    last_error = None
    
    for i in range(len(GEMINI_KEYS)):
        idx = (current_key_idx + i) % len(GEMINI_KEYS)
        key = GEMINI_KEYS[idx]
        try:
            genai.configure(api_key=key)
            model = genai.GenerativeModel('gemini-2.5-flash', generation_config={"response_mime_type": "application/json"})
            response = await model.generate_content_async(prompt)
            
            text = response.text.strip()
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            data = json.loads(text)
            
            current_key_idx = (idx + 1) % len(GEMINI_KEYS)
            break
        except Exception as e:
            print(f"Failed with key {key[:8]}... : {e}")
            last_error = str(e)
            continue
    else:
        return {"error": f"All API keys failed. Last error: {last_error}"}
        
    # Calculate macros dynamically
    national = data.get("national", {})
    total_prod = sum([
        national.get("solar", 0),
        national.get("wind", 0),
        national.get("hydro", 0),
        national.get("nuclear", 0),
        national.get("thermal", 0),
        national.get("biomass", 0)
    ])
    data["total_production"] = total_prod
    # Ensure realistic usage vs production. If AI hallucinates, clamp export.
    usage = data.get("total_usage", 200000)
    if total_prod < usage:
        total_prod = usage + random.randint(500, 3000)
        data["total_production"] = total_prod
    
    data["total_usage"] = usage
    data["net_export"] = total_prod - usage
    
    def clamp_coords(lat, lng, state_name=""):
        # General India Bounds (approx)
        lat = max(8.4, min(37.0, lat))
        lng = max(68.5, min(97.0, lng))
        
        # --- TIGHT STATE-SPECIFIC CLAMPING ---
        if state_name:
            if "Tamil Nadu" in state_name:
                lat = max(8.5, min(13.2, lat))
                lng = max(77.0, min(80.0, lng))
                if lat < 10.0 and lng > 79.2: lng = 79.2 # Avoid Sri Lanka gap
            elif "Gujarat" in state_name:
                lat = max(20.2, min(24.7, lat))
                lng = max(68.2, min(74.2, lng))
            elif "Odisha" in state_name or "Bengal" in state_name:
                lat = max(18.0, min(27.0, lat))
                lng = max(81.5, min(89.0, lng))
            elif "Maharashtra" in state_name:
                lat = max(15.8, min(22.0, lat))
                lng = max(72.7, min(80.5, lng))
            elif "Andhra" in state_name:
                lat = max(13.0, min(19.0, lat))
                lng = max(77.0, min(84.0, lng))

        # Final Southern Tip Clamp
        if lat < 9.5:
            lat = max(8.5, lat)
            lng = min(78.5, max(77.0, lng))
        return [lat, lng]

    # --- DEFINITION OF MAJOR ENERGY HUBS FOR REALISTIC DISTRIBUTION ---
    ENERGY_HUBS = [
        {"name": "Bhadla Solar Hub", "type": "Solar", "coords": [27.5, 72.2], "district": "Jodhpur", "state": "Rajasthan"},
        {"name": "Pavagada Solar Hub", "type": "Solar", "coords": [14.2, 77.2], "district": "Tumkur", "state": "Karnataka"},
        {"name": "Rewa Solar Hub", "type": "Solar", "coords": [24.5, 81.5], "district": "Rewa", "state": "Madhya Pradesh"},
        {"name": "Charanka Solar Park", "type": "Solar", "coords": [23.9, 71.2], "district": "Patan", "state": "Gujarat"},
        {"name": "Kurnool Ultra Solar", "type": "Solar", "coords": [15.6, 78.3], "district": "Kurnool", "state": "Andhra Pradesh"},
        {"name": "Banaskantha Solar", "type": "Solar", "coords": [24.2, 71.8], "district": "Banaskantha", "state": "Gujarat"},
        {"name": "Kamuthi Solar Hub", "type": "Solar", "coords": [9.3, 78.4], "district": "Ramanathapuram", "state": "Tamil Nadu"},
        {"name": "Jaisalmer Wind Hub", "type": "Wind", "coords": [26.9, 70.9], "district": "Jaisalmer", "state": "Rajasthan"},
        {"name": "Kutch Wind Hub", "type": "Wind", "coords": [23.4, 69.8], "district": "Kutch", "state": "Gujarat"},
        {"name": "Muppandal Wind Hub", "type": "Wind", "coords": [8.2, 77.5], "district": "Kanyakumari", "state": "Tamil Nadu"},
        {"name": "Satara Wind Farms", "type": "Wind", "coords": [17.7, 74.0], "district": "Satara", "state": "Maharashtra"},
        {"name": "Tehri Hydro Hub", "type": "Hydro", "coords": [30.4, 78.5], "district": "Tehri Garhwal", "state": "Uttarakhand"},
        {"name": "Bhakra Hydro Hub", "type": "Hydro", "coords": [31.4, 76.4], "district": "Bilaspur", "state": "Himachal Pradesh"},
        {"name": "Sardar Sarovar Hub", "type": "Hydro", "coords": [21.8, 73.7], "district": "Narmada", "state": "Gujarat"},
        {"name": "Koyna Hydro Hub", "type": "Hydro", "coords": [17.4, 73.7], "district": "Satara", "state": "Maharashtra"},
        {"name": "Idukki Hydro Hub", "type": "Hydro", "coords": [9.8, 77.0], "district": "Idukki", "state": "Kerala"},
        {"name": "Kudankulam Nuclear", "type": "Nuclear", "coords": [8.2, 77.7], "district": "Tirunelveli", "state": "Tamil Nadu"},
        {"name": "Kaiga Nuclear Hub", "type": "Nuclear", "coords": [14.8, 74.4], "district": "Uttara Kannada", "state": "Karnataka"},
        {"name": "Tarapur Nuclear Hub", "type": "Nuclear", "coords": [19.8, 72.7], "district": "Palghar", "state": "Maharashtra"},
        {"name": "Narora Atomic Hub", "type": "Nuclear", "coords": [28.1, 78.4], "district": "Bulandshahr", "state": "Uttar Pradesh"},
        {"name": "Vindhyachal Thermal", "type": "Thermal", "coords": [24.1, 82.7], "district": "Singrauli", "state": "Madhya Pradesh"},
        {"name": "Mundra Thermal Hub", "type": "Thermal", "coords": [22.8, 69.7], "district": "Kutch", "state": "Gujarat"},
        {"name": "Talcher Thermal Hub", "type": "Thermal", "coords": [20.9, 85.2], "district": "Angul", "state": "Odisha"},
        {"name": "Korba Thermal Hub", "type": "Thermal", "coords": [22.3, 82.7], "district": "Korba", "state": "Chhattisgarh"},
        {"name": "NTPC Dadri Hub", "type": "Thermal", "coords": [28.6, 77.6], "district": "Gautam Buddh Nagar", "state": "Uttar Pradesh"},
        {"name": "Farakka Thermal Hub", "type": "Thermal", "coords": [24.8, 87.9], "district": "Murshidabad", "state": "West Bengal"},
        {"name": "Nanded Biomass Hub", "type": "Biomass", "coords": [19.2, 77.3], "district": "Nanded", "state": "Maharashtra"},
        {"name": "Erode Biomass Hub", "type": "Biomass", "coords": [11.3, 77.7], "district": "Erode", "state": "Tamil Nadu"},
        {"name": "Sangrur Biomass Hub", "type": "Biomass", "coords": [30.2, 75.8], "district": "Sangrur", "state": "Punjab"}
    ]

    all_plants = data.get("plants", [])
    
    # Pre-clamp all original plants from Gemini
    for p in all_plants:
        if "coords" in p:
            p["coords"] = clamp_coords(p["coords"][0], p["coords"][1], p.get("state", ""))

    target_count = 247
    while len(all_plants) < target_count:
        # Instead of jittering originals, pick from our high-accuracy Hub list
        hub = random.choice(ENERGY_HUBS)
        
        # Circular Jitter for a natural grouping around the hub
        angle = random.uniform(0, 2 * 3.14159)
        radius = random.uniform(0, 0.25) # Spread pins realistically within ~20km of hub
        lat_jitter = radius * 0.7 
        lng_jitter = radius * math.cos(hub["coords"][0] * 3.14 / 180) # Adjust for longitude compression
        
        new_plant = {
            "type": hub["type"],
            "state": hub["state"],
            "district": hub["district"],
            "capacity_mw": random.randint(50, 400),
            "current_prod_mw": 0, # Calculated below
            "coords": clamp_coords(hub["coords"][0] + lat_jitter, hub["coords"][1] + lng_jitter, hub["state"])
        }
        
        # Varied Naming for Hub Clones
        variants = ["Grid", "Sector", "Module", "Ph", "Block", "Node"]
        v = random.choice(variants)
        idx = random.randint(11, 99)
        tag = random.choice(["A", "B", "C", "X", ""])
        new_plant["name"] = f"{hub['name'].split()[0]} {v} {idx}{tag}"
        
        new_plant["current_prod_mw"] = int(new_plant["capacity_mw"] * random.uniform(0.4, 0.85))
        all_plants.append(new_plant)
            
    # CRITICAL: SYNCHRONIZE NATIONAL CATEGORIES WITH PLANT DATA
    # This prevents "Solar 0 MW" appearing while Solar pins are active
    category_totals = {
        "solar": 0, "wind": 0, "hydro": 0, "nuclear": 0, "thermal": 0, "biomass": 0
    }
    for p in all_plants:
        ptype = p.get("type", "").lower()
        if ptype in category_totals:
            category_totals[ptype] += p.get("current_prod_mw", 0)
    
    # Update the national stats to match the generated plants
    data["national"] = {k: int(v) for k, v in category_totals.items()}
    total_prod = sum(category_totals.values())
    data["total_production"] = total_prod
    
    # Ensure usage stays slightly below total production for realistic net export
    usage = int(total_prod * 0.98) # Assume 2% export
    data["total_usage"] = usage
    data["net_export"] = total_prod - usage
    
    # Shuffle plants so the sidebar shows a diverse mix
    random.shuffle(all_plants)
    data["plants"] = all_plants[:target_count]
    
    # Save to Supabase
    supabase.table("energy_data").upsert(
        {
            "record_date": data.get("date", iso_today)[:10],
            "stats": data
        },
        on_conflict="record_date"
    ).execute()
    
    return data

@app.get("/history")
async def get_history():
    if not supabase:
        return []
    result = supabase.table("energy_data").select("*").order("record_date", desc=True).limit(7).execute()
    return result.data

@app.get("/latest")
async def get_latest():
    if not supabase:
        return {"error": "Supabase not configured"}
    result = supabase.table("energy_data").select("*").order("record_date", desc=True).limit(1).execute()
    if result.data:
        return result.data[0]
    return {"error": "No data found"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
