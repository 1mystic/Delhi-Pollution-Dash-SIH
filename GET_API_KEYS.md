# 🔑 API Keys Setup Guide

## Required API Keys for Real Data Integration

---

## 1. NASA FIRMS (Fire Detection) 🔥

### What You Get:
- Real-time active fire detection from satellites
- Tracks stubble burning in Punjab/Haryana
- Fire Radiative Power (FRP) measurements
- Confidence levels for each detection

### How to Get API Key:

1. **Visit:** https://firms.modaps.eosdis.nasa.gov/api/

2. **Click:** "Request API Key" button

3. **Fill Form:**
   - Email address
   - Your name
   - Organization: "Smart India Hackathon - Aura Delhi Project"
   - Use case: "Air quality monitoring and stubble burning detection for Delhi-NCR"

4. **Submit:** You'll receive the API key via email within minutes

5. **Add to `.env`:**
   ```properties
   NASA_FIRMS_API_KEY=YOUR_KEY_HERE
   ```

**Cost:** 100% FREE ✅
**Rate Limit:** Unlimited for research/educational use
**Data Refresh:** Every 3 hours (satellite passes)

---

## 2. OpenWeatherMap (Weather Data) ⛅

### What You Get:
- Current weather conditions
- Wind speed & direction (crucial for pollution dispersal)
- Temperature, humidity, pressure
- 5-day forecast

### How to Get API Key:

1. **Visit:** https://openweathermap.org/api

2. **Click:** "Sign Up" (top right)

3. **Create Account:**
   - Email
   - Username
   - Password

4. **Get API Key:**
   - After login, go to "API keys" tab
   - Default key is auto-generated
   - Copy the key

5. **Add to `.env`:**
   ```properties
   OPENWEATHER_API_KEY=YOUR_KEY_HERE
   ```

**Cost:** FREE tier available ✅
**Free Tier Limits:** 
- 1,000 API calls/day
- 60 calls/minute
- Enough for our needs (we call every 30 min = 48 calls/day)

**Paid Plan:** $40/month for 100,000 calls (optional)

---

## 3. CPCB (Air Quality Data) 🌫️

### What You Get:
- Real-time AQI from 40+ Delhi-NCR monitoring stations
- PM2.5, PM10, NO2, SO2, CO, O3 readings
- Official government data

### How to Get Access:

**GOOD NEWS:** No API key needed! ✅

CPCB data is available via data.gov.in as public data.

**API URL:** `https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69`

**Public API Key (already included):** `579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b`

Already configured in our code! ✅

---

## 4. Google Maps (Optional - Safe Routes) 🗺️

### What You Get:
- Route optimization
- Traffic data
- Alternative route suggestions for clean air paths

### How to Get API Key:

1. **Visit:** https://console.cloud.google.com/

2. **Create Project:**
   - Click "New Project"
   - Name: "Aura Delhi"

3. **Enable APIs:**
   - Search "Maps JavaScript API"
   - Search "Directions API"
   - Click "Enable" for both

4. **Create Credentials:**
   - Go to "Credentials"
   - "Create Credentials" → "API Key"
   - Copy the key

5. **Add to `.env`:**
   ```properties
   GOOGLE_MAPS_API_KEY=YOUR_KEY_HERE
   ```

**Cost:** 
- FREE tier: $200 credit/month
- Routes API: $5 per 1000 requests
- Our usage: ~100 requests/day = ~$15/month
- **Within free tier!** ✅

**Status:** Optional for now (can add later)

---

## Quick Setup Checklist

```bash
# 1. Get NASA FIRMS key (5 minutes)
Visit: https://firms.modaps.eosdis.nasa.gov/api/

# 2. Get OpenWeatherMap key (3 minutes)
Visit: https://openweathermap.org/api

# 3. Update .env file
cd aura-api
# Edit .env and add your keys

# 4. Test the integrations
cd ../aura-etl
python flows/nasa_fires.py  # Test NASA FIRMS
python flows/cpcb_realtime.py  # Test CPCB (no key needed!)
```

---

## Your `.env` File Should Look Like:

```properties
# Database
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/aura_db

# External APIs
CPCB_API_URL=https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69

# NASA FIRMS - Add your key here
NASA_FIRMS_API_KEY=abc123xyz456  # ← YOUR KEY
NASA_FIRMS_API_URL=https://firms.modaps.eosdis.nasa.gov/api/area

# OpenWeatherMap - Add your key here
OPENWEATHER_API_KEY=def789ghi012  # ← YOUR KEY
OPENWEATHER_API_URL=https://api.openweathermap.org/data/2.5

# Google Maps (Optional)
GOOGLE_MAPS_API_KEY=jkl345mno678  # ← YOUR KEY (if using)
```

---

## Testing API Keys

### Test NASA FIRMS:
```bash
cd aura-etl
python -c "
import asyncio
from flows.nasa_fires import NASAFiresIngestion

async def test():
    ingestion = NASAFiresIngestion()
    fires = await ingestion.fetch_fire_data(days=1)
    print(f'Fetched {len(fires)} fires!')

asyncio.run(test())
"
```

### Test OpenWeatherMap:
```bash
curl "https://api.openweathermap.org/data/2.5/weather?q=Delhi&appid=YOUR_KEY"
```

### Test CPCB:
```bash
curl "https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69?api-key=579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b&format=json&limit=1"
```

---

## Cost Summary

| API | Cost | Our Usage | Monthly Cost |
|-----|------|-----------|--------------|
| CPCB | FREE | Unlimited | $0 ✅ |
| NASA FIRMS | FREE | Unlimited | $0 ✅ |
| OpenWeatherMap | FREE tier | ~1,500 calls/month | $0 ✅ |
| Google Maps | $200 free credit | ~3,000 calls/month | $0 ✅ |
| **TOTAL** | | | **$0** 🎉 |

**All APIs are FREE for our project!** 🎊

---

## Next Steps

1. ✅ Get NASA FIRMS API key (5 min)
2. ✅ Get OpenWeatherMap API key (3 min)
3. ✅ Update `.env` file
4. ✅ Test connections
5. ✅ Run data ingestion scripts
6. ✅ See real data in your dashboard!

**Total time: 10 minutes** ⏱️

---

## Support

If you face issues getting API keys:

1. **NASA FIRMS:** Email earthdata@nasa.gov
2. **OpenWeatherMap:** https://openweathermap.org/faq
3. **CPCB:** No support needed (public data!)

---

**Let's get those keys and make your dashboard LIVE with real data!** 🚀
