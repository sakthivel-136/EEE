# NEXUS — India Green-Grid Intelligence (IGGI)

**SAKTHIVEL C | II CSE B | 23UCS019**

Real-time energy intelligence dashboard for the Indian Power Grid, powered by Gemini AI.

## Tech Stack
- **Frontend**: Next.js 15, Leaflet Maps, Framer Motion, TailwindCSS
- **Backend**: FastAPI, Google Gemini 2.5 Flash, Supabase (Postgres)
- **Hosting**: Vercel (Frontend) + Render (Backend)

## Setup

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
# Create .env with GEMINI_API_KEY, SUPABASE_URL, SUPABASE_KEY
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
npm install
# Create .env.local with NEXT_PUBLIC_API_URL
npm run dev
```

## Deployment
- **Backend (Render)**: Connect this repo → set Root Directory to `backend` → add env vars
- **Frontend (Vercel)**: Connect this repo → set Root Directory to `frontend` → add `NEXT_PUBLIC_API_URL`

## SQL Schema (Supabase)
```sql
CREATE TABLE IF NOT EXISTS public.energy_data (
    record_date DATE PRIMARY KEY,
    stats JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.energy_data DISABLE ROW LEVEL SECURITY;
```
