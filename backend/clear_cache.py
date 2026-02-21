import os
from datetime import datetime
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_KEY")

if not supabase_url or not supabase_key:
    print("Missing credentials")
    exit(1)

supabase: Client = create_client(supabase_url, supabase_key)
today = datetime.now().isoformat()[:10]

print(f"Clearing record for: {today}")
try:
    res = supabase.table("energy_data").delete().eq("record_date", today).execute()
    print(f"Success: {res.data}")
except Exception as e:
    print(f"Error: {e}")
