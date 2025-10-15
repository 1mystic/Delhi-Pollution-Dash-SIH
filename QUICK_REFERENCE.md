# ⚡ Aura-Delhi - Quick Reference Card

## 🎯 What You Have Now

✅ **Full-Stack Air Quality Platform:**
- Next.js 15 dashboard with custom CSS
- FastAPI backend with 8 REST endpoints  
- 5 Database models (Location, AQIReading, SourceContribution, Forecast, Alert)
- Real-time charts (ECharts)
- Interactive map (Leaflet + OpenStreetMap)
- Complete data integration (SWR hooks)

## 🚀 3-Step Quick Start

### Step 1: Install & Setup PostgreSQL
```powershell
# Download: https://www.postgresql.org/download/windows/
# Install with: username=postgres, password=postgres, port=5432

# Create database:
psql -U postgres
CREATE DATABASE aura_db;
\q
```

### Step 2: Initialize Database
```powershell
cd aura-api
python scripts/init_db.py
# ✓ Creates 5 stations + 7,200 readings
```

### Step 3: Start Both Servers
```powershell
# Terminal 1 - Backend
cd aura-api
uvicorn app.main:app --reload --port 8000

# Terminal 2 - Frontend  
cd aura-dashboard
npm run dev
```

**Open:** http://localhost:3000/dashboard

---

## 📁 Project Structure

```
Delhi-pollution-dash-sih/
├── aura-dashboard/          → Next.js frontend (TypeScript)
│   ├── app/
│   │   ├── dashboard/page.tsx    → Main dashboard
│   │   └── globals.css           → Custom CSS (350+ lines)
│   ├── components/
│   │   ├── charts/               → ECharts components
│   │   ├── maps/MapView.tsx      → Leaflet map
│   │   └── layout/               → Sidebar, Header
│   ├── lib/api.ts                → API client
│   ├── hooks/useAQI.ts           → SWR data hooks
│   └── .env.local                → Frontend config
│
├── aura-api/                → FastAPI backend (Python 3.13)
│   ├── app/
│   │   ├── main.py               → FastAPI app
│   │   ├── routers/              → API endpoints
│   │   ├── models/database.py    → SQLAlchemy models
│   │   ├── schemas/schemas.py    → Pydantic schemas
│   │   └── database.py           → DB connection
│   ├── scripts/init_db.py        → Database seeder
│   └── .env (create from .env.example)
│
└── Documentation/
    ├── DEVELOPMENT_GUIDE.md      → Full setup guide
    ├── PROJECT_COMPLETE.md       → Project summary
    └── README.md                 → Overview
```

---

## 🔌 API Endpoints

**Base URL:** http://localhost:8000/api/v1

| Endpoint | Description |
|----------|-------------|
| `GET /locations` | All monitoring stations |
| `GET /aqi/now?lat=X&lon=Y` | Real-time AQI |
| `GET /aqi/timeseries?location_id=1&days=30` | Historical data |
| `GET /aqi/map` | All stations for map |
| `GET /sources/latest?location_id=1` | Source contribution |
| `GET /forecast/72h?location_id=1` | 72-hour forecast |
| `GET /alerts` | Active alerts |

**Interactive Docs:** http://localhost:8000/docs

---

## 🎨 Dashboard Features

1. **Real-Time AQI Card**
   - Current AQI value
   - Category (Good/Moderate/Poor/Severe)
   - Color-coded background

2. **Interactive Map**
   - 5 monitoring stations
   - Color-coded by AQI level
   - Click for station details

3. **Charts**
   - AQI Trend (30 days)
   - Source Contribution (bar chart)
   - Monthly Averages

4. **Info Cards**
   - Primary pollutant
   - Wind direction & speed
   - Temperature
   - Humidity

5. **Source Selector**
   - Filter by pollution source
   - Icons for each category

---

## 🗄️ Database Schema

**5 Tables:**

1. **locations** - Monitoring stations
   - id, name, type, latitude, longitude, district, state

2. **aqi_readings** - Time-series air quality
   - id, location_id, timestamp, aqi, category
   - pm25, pm10, no2, so2, co, o3
   - temperature, humidity, wind_speed, wind_direction

3. **source_contributions** - Pollution sources
   - id, location_id, timestamp
   - stubble_burning, vehicular, industrial, dust, other
   - confidence, model_version

4. **forecasts** - AQI predictions
   - id, location_id, timestamp
   - forecast_aqi, confidence, model_version

5. **alerts** - Air quality alerts
   - id, location_id, timestamp
   - severity, message, is_active

---

## 🛠️ Tech Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | Next.js | 15.0.0 |
| UI | Custom CSS | - |
| Charts | ECharts | 5.5.0 |
| Maps | Leaflet | 1.9.4 |
| State | SWR | 2.2.5 |
| Backend | FastAPI | Latest |
| Database | PostgreSQL | 17 |
| ORM | SQLAlchemy | 2.0 |
| Language | TypeScript/Python | 5.6/3.13 |

---

## 🚨 Common Issues & Fixes

### "Database connection failed"
```powershell
# Check PostgreSQL is running
pg_isready -U postgres

# Verify .env file
cd aura-api
cat .env
# DATABASE_URL should be: postgresql://postgres:postgres@localhost:5432/aura_db
```

### "Port 8000 already in use"
```powershell
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### "Module not found" (Frontend)
```powershell
cd aura-dashboard
npm install
```

### "Module not found" (Backend)
```powershell
cd aura-api
pip install -r requirements.txt
```

### Charts not rendering
- Wait 2-3 seconds after page load
- Check browser console for errors
- Components have 100ms initialization delay

---

## 📊 Sample Data Generated

After running `python scripts/init_db.py`:

- **5 Locations:** Connaught Place, Anand Vihar, RK Puram, Dwarka, Rohini
- **7,200 AQI Readings:** 60 days × 24 hours × 5 locations
- **300 Source Contributions:** 60 days × 5 locations
- **60 Forecasts:** 12 points × 5 locations
- **3 Alerts:** Sample notifications

---

## 🔄 Data Refresh Rates

| Data Type | Refresh Interval |
|-----------|-----------------|
| Current AQI | 60 seconds |
| Charts | 5 minutes |
| Forecasts | 1 hour |
| Map Stations | 60 seconds |

---

## 🎯 Key Features

✅ **Zero Paid Dependencies** - Uses OpenStreetMap (free)  
✅ **Custom CSS Only** - No Tailwind, no Bootstrap  
✅ **Type-Safe** - Full TypeScript coverage  
✅ **Auto-Refresh** - SWR handles data fetching  
✅ **Responsive** - Works on desktop & mobile  
✅ **Production-Ready** - Error handling, loading states  

---

## 📝 Environment Variables

**Backend (.env):**
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aura_db
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

---

## 🎨 AQI Color Codes

| Category | AQI Range | Color |
|----------|-----------|-------|
| Good | 0-50 | Green (#13CD3C) |
| Moderate | 51-100 | Blue (#51CDE9) |
| Poor | 101-200 | Orange (#FF6647) |
| Very Poor | 201-300 | Pink (#FF2E6D) |
| Severe | 301-400 | Purple (#9F2E6D) |
| Hazardous | 400+ | Dark Red (#7E0023) |

---

## 🧪 Testing Your Setup

### 1. Backend Health Check
```powershell
curl http://localhost:8000/health
# Should return: {"status":"healthy"}
```

### 2. API Test
```powershell
curl http://localhost:8000/api/v1/locations
# Should return JSON array with 5 locations
```

### 3. Frontend Check
- Open http://localhost:3000/dashboard
- Open DevTools → Console (should have no red errors)
- Open DevTools → Network → Filter: XHR
- Should see requests to `localhost:8000/api/v1/*`

---

## 📚 Documentation Files

1. **README.md** - Project overview
2. **DEVELOPMENT_GUIDE.md** - Complete setup guide
3. **PROJECT_COMPLETE.md** - Detailed project summary
4. **QUICK_REFERENCE.md** - This file
5. **CSS_REFERENCE.md** - Styling guide
6. **FIXES_APPLIED.md** - Error solutions
7. **LEAFLET_INTEGRATION.md** - Map setup

---

## 🏁 Success Criteria

✅ Backend runs on port 8000  
✅ Frontend runs on port 3000  
✅ Dashboard loads without errors  
✅ Map shows 5 stations  
✅ Charts display data  
✅ Data auto-refreshes  
✅ All components work  

---

## 🚀 What's Next?

1. **For Development:**
   - Follow DEVELOPMENT_GUIDE.md
   - Run `init_db.py`
   - Start both servers
   - Access dashboard

2. **For Production:**
   - Set up GCP project
   - Deploy PostgreSQL (Cloud SQL)
   - Deploy backend (Cloud Run/GKE)
   - Deploy frontend (Vercel)
   - Configure domain & SSL

3. **For ML:**
   - Train forecasting model
   - Train source apportionment model
   - Integrate with API

---

**📞 Need Help?**
- Check DEVELOPMENT_GUIDE.md for detailed steps
- Review FIXES_APPLIED.md for common errors
- Inspect browser console for frontend issues
- Check `uvicorn` terminal output for backend logs

---

**🎉 You're all set! Install PostgreSQL and run the 3 commands above to start your Aura-Delhi platform!**
