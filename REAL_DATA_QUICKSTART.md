# 🚀 Phase 2: Real Data Integration - Getting Started

## ✅ What We've Just Created

### 1. Real-Time Data Integration Scripts

#### CPCB Real-Time AQI Ingestion (`aura-etl/flows/cpcb_realtime.py`)
**Purpose:** Fetch live air quality data from 40+ government monitoring stations

**Features:**
- ✅ Fetches data from CPCB (Central Pollution Control Board)
- ✅ Auto-calculates AQI from PM2.5, PM10, NO2, SO2, CO, O3
- ✅ Stores in PostgreSQL database
- ✅ Auto-creates new monitoring stations
- ✅ Updates every 15 minutes
- ✅ Indian AQI calculation method (0-500 scale)

**API:** Public data from data.gov.in (NO KEY NEEDED!)

---

#### NASA FIRMS Fire Detection (`aura-etl/flows/nasa_fires.py`)
**Purpose:** Track stubble burning fires in Punjab/Haryana/UP

**Features:**
- ✅ Fetches satellite fire detections
- ✅ Calculates distance from Delhi
- ✅ Identifies likely stubble burning (vs forest fires)
- ✅ Fire Radiative Power (FRP) measurements
- ✅ Auto-updates source contribution percentages
- ✅ Creates `fire_detections` table
- ✅ Updates every 6 hours

**API:** Requires free NASA FIRMS API key

---

### 2. Configuration Updates

#### Updated `.env` file with:
```properties
# CPCB - No key needed!
CPCB_API_URL=https://api.data.gov.in/resource/...

# NASA FIRMS - Get free key at: https://firms.modaps.eosdis.nasa.gov/api/
NASA_FIRMS_API_KEY=your_key_here
NASA_FIRMS_API_URL=https://firms.modaps.eosdis.nasa.gov/api/area

# OpenWeatherMap - Get free key at: https://openweathermap.org/api
OPENWEATHER_API_KEY=your_key_here
OPENWEATHER_API_URL=https://api.openweathermap.org/data/2.5
```

---

### 3. Documentation Created

- ✅ `PHASE2_INTEGRATION_PLAN.md` - Complete roadmap for real data integration
- ✅ `GET_API_KEYS.md` - Step-by-step guide to get API keys
- ✅ This file - Quick start guide

---

## 🎯 Next Steps (In Order)

### Step 1: Get API Keys (10 minutes)

#### Option A: Just NASA FIRMS (Start Simple)
1. Visit: https://firms.modaps.eosdis.nasa.gov/api/
2. Click "Request API Key"
3. Fill form with your email
4. Check email for API key
5. Copy key to `.env` file

#### Option B: Get All Keys (Recommended)
Follow the detailed guide in `GET_API_KEYS.md`

---

### Step 2: Install Dependencies (2 minutes)

```powershell
# Navigate to ETL folder
cd aura-etl

# Install required packages
pip install httpx psycopg[binary] python-dotenv
```

**Packages:**
- `httpx` - Async HTTP client for API calls
- `psycopg[binary]` - PostgreSQL driver (Python 3.13 compatible)
- `python-dotenv` - Load environment variables

---

### Step 3: Test CPCB Integration (NO API KEY NEEDED!)

```powershell
# Still in aura-etl folder
python flows/cpcb_realtime.py
```

**What This Does:**
1. Fetches latest data from all Delhi-NCR CPCB stations
2. Parses pollutant readings (PM2.5, PM10, NO2, etc.)
3. Calculates AQI using Indian standard
4. Creates/updates locations in database
5. Stores AQI readings with timestamps

**Expected Output:**
```
INFO - Starting CPCB data ingestion...
INFO - Fetched 150 records from CPCB API
INFO - Created new location: Anand Vihar
INFO - Stored reading for Anand Vihar: AQI=245, Category=Poor
INFO - Created new location: Punjabi Bagh
INFO - Stored reading for Punjabi Bagh: AQI=189, Category=Moderate
... (more stations)
INFO - CPCB data ingestion completed!
```

---

### Step 4: Test NASA FIRMS (Requires API Key)

```powershell
# Make sure you added NASA_FIRMS_API_KEY to .env file
python flows/nasa_fires.py
```

**What This Does:**
1. Fetches fire detections from satellites (last 24 hours)
2. Filters for Punjab/Haryana/UP region
3. Calculates distance from Delhi
4. Identifies likely stubble burning
5. Creates `fire_detections` table
6. Updates source contribution percentages

**Expected Output:**
```
INFO - Starting NASA FIRMS fire data ingestion...
INFO - Fetched 487 fire detections from NASA FIRMS
INFO - Parsed 487 fire detections
INFO - Inserted 487 new fire detections
INFO - Fire statistics: {
    'total_fires_24h': 487,
    'stubble_fires_24h': 245,
    'total_fire_power_mw': 3456.7,
    'closest_fire_km': 145.3
}
INFO - Updated source contributions: Stubble=45.2%, Fires=245, Closest=145.3km
INFO - NASA FIRMS data ingestion completed!
```

---

### Step 5: View Real Data in Dashboard

```powershell
# Start backend (in separate terminal)
cd aura-api
uvicorn app.main:app --reload --port 8000

# Start frontend (in another terminal)
cd aura-dashboard
npm run dev
```

**Visit:** http://localhost:3000/dashboard

**You Should See:**
- ✅ Real station names (Anand Vihar, Punjabi Bagh, etc.)
- ✅ Current AQI values from CPCB
- ✅ Updated timestamps (last 15 minutes)
- ✅ Real pollutant readings
- ✅ Source contribution showing stubble burning %

---

## 🔄 Running Continuously (Production Mode)

### Option 1: Manual Schedule
Run these commands periodically:

```powershell
# Every 15 minutes - CPCB data
python flows/cpcb_realtime.py

# Every 6 hours - Fire data
python flows/nasa_fires.py
```

### Option 2: Background Service (Modify Scripts)

In `cpcb_realtime.py`, change last line to:
```python
if __name__ == "__main__":
    # Run continuously every 15 minutes
    asyncio.run(run_continuous(interval_minutes=15))
```

In `nasa_fires.py`, change last line to:
```python
if __name__ == "__main__":
    # Run continuously every 6 hours
    asyncio.run(run_continuous(interval_hours=6))
```

Then run in background:
```powershell
# Terminal 1: CPCB ingestion
python flows/cpcb_realtime.py

# Terminal 2: NASA FIRMS ingestion  
python flows/nasa_fires.py
```

### Option 3: Windows Task Scheduler (Recommended)

1. Open Task Scheduler
2. Create Basic Task
3. Name: "CPCB AQI Ingestion"
4. Trigger: Daily, repeat every 15 minutes
5. Action: Run program
   - Program: `python.exe`
   - Arguments: `flows\cpcb_realtime.py`
   - Start in: `G:\synced-pc\1_Work\projects\Delhi-pollution-dash-sih\aura-etl`

Repeat for NASA FIRMS with 6-hour interval.

---

## 📊 Verify Real Data

### Check Database:

```sql
-- View latest AQI readings
SELECT l.name, a.timestamp, a.aqi, a.category, a.pm25, a.pm10
FROM aqi_readings a
JOIN locations l ON a.location_id = l.id
WHERE a.timestamp > NOW() - INTERVAL '1 hour'
ORDER BY a.timestamp DESC;

-- View fire detections
SELECT COUNT(*) as total_fires,
       COUNT(*) FILTER (WHERE is_likely_stubble = TRUE) as stubble_fires
FROM fire_detections
WHERE timestamp > NOW() - INTERVAL '24 hours';

-- View source contributions
SELECT l.name, s.timestamp, s.stubble_burning, s.vehicular, s.industrial
FROM source_contributions s
JOIN locations l ON s.location_id = l.id
ORDER BY s.timestamp DESC
LIMIT 10;
```

---

## 🐛 Troubleshooting

### Issue: "Import httpx could not be resolved"
**Solution:**
```powershell
pip install httpx
```

### Issue: "Import psycopg could not be resolved"
**Solution:**
```powershell
pip install psycopg[binary]
```

### Issue: "NASA FIRMS returns no data"
**Check:**
1. API key is correct in `.env`
2. API key is activated (check email)
3. Try visiting the API URL in browser

### Issue: "CPCB returns empty records"
**This is normal!** CPCB API can sometimes return no data. The script will:
- Log a warning
- Skip processing
- Try again in next run

### Issue: "Database connection failed"
**Solution:**
```powershell
# Make sure PostgreSQL is running
# Make sure DATABASE_URL in .env is correct
# Test connection:
cd aura-api
python scripts/test_postgres_connection.py
```

---

## 📈 What's Different Now?

### Before (Prototype):
- ❌ Dummy data generated in `init_db.py`
- ❌ Static readings
- ❌ Fake timestamps
- ❌ No real locations
- ❌ Manual updates only

### After (Real Data):
- ✅ Live data from CPCB stations
- ✅ Updates every 15 minutes
- ✅ Real satellite fire detections
- ✅ Actual monitoring station locations
- ✅ Automatic source attribution
- ✅ Current timestamps
- ✅ Real pollutant concentrations

---

## 🎯 Success Checklist

- [ ] Got NASA FIRMS API key
- [ ] Updated `.env` with API keys
- [ ] Installed httpx and psycopg
- [ ] Ran `cpcb_realtime.py` successfully
- [ ] Saw new locations created in database
- [ ] Ran `nasa_fires.py` successfully (if API key added)
- [ ] Saw fire_detections table created
- [ ] Refreshed dashboard - seeing real station names
- [ ] Checked database - seeing recent timestamps
- [ ] Set up continuous ingestion (optional)

---

## 📚 Additional Resources

- **CPCB API Docs:** https://data.gov.in/resource/real-time-air-quality-index
- **NASA FIRMS:** https://earthdata.nasa.gov/earth-observation-data/near-real-time/firms
- **Indian AQI Standard:** https://app.cpcbccr.com/AQI_India/
- **Phase 2 Plan:** See `PHASE2_INTEGRATION_PLAN.md`
- **API Keys Guide:** See `GET_API_KEYS.md`

---

## 🚀 Quick Start Commands

```powershell
# 1. Get API key
# Visit: https://firms.modaps.eosdis.nasa.gov/api/

# 2. Update .env
# Add NASA_FIRMS_API_KEY=your_key_here

# 3. Install dependencies
cd aura-etl
pip install httpx psycopg[binary] python-dotenv

# 4. Test CPCB (no key needed)
python flows/cpcb_realtime.py

# 5. Test NASA FIRMS (needs key)
python flows/nasa_fires.py

# 6. Check dashboard
# Visit: http://localhost:3000/dashboard
```

---

**🎉 You're now ingesting REAL air quality data from government sources and satellite imagery!**

**Next Phase:** ML forecasting models + Real-time WebSocket updates 🚀
