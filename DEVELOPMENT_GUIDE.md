# 🚀 Aura-Delhi Development Setup & Quick Start

## Current Development Status

✅ **Completed:**
- Full project structure (Frontend, Backend, ML, ETL, Infrastructure)
- Next.js dashboard with custom CSS (Tailwind removed)
- All UI components (charts with ECharts, Leaflet map with OpenStreetMap)
- FastAPI backend with complete route implementations
- SQLAlchemy database models (Location, AQIReading, SourceContribution, Forecast, Alert)
- Frontend-backend integration with SWR for data fetching
- Database initialization script with sample data

⚠️ **Pending:**
- PostgreSQL database setup
- Run database initialization
- ML model training with real data
- ETL pipeline execution
- WebSocket real-time updates

---

## Prerequisites

- **Python 3.13** (backend dependencies installed)
- **Node.js 18+** & npm (frontend dependencies installed)
- **PostgreSQL 17** (needs installation)
- Git

---

## 🗄️ Database Setup (CRITICAL - DO THIS FIRST)

### Option 1: Install PostgreSQL Locally (Recommended for Development)

1. **Download PostgreSQL 17:**
   - Windows: https://www.postgresql.org/download/windows/
   - Use EDB installer (includes pgAdmin)

2. **Install with these settings:**
   ```
   Port: 5432
   Username: postgres
   Password: postgres  (or set your own)
   Database: postgres (default)
   ```

3. **Create Aura database:**
   ```powershell
   # Using psql command line
   psql -U postgres
   CREATE DATABASE aura_db;
   \q
   ```

   OR use pgAdmin GUI:
   - Right-click "Databases" → Create → Database
   - Name: `aura_db`

4. **Configure connection:**
   ```powershell
   cd aura-api
   cp .env.example .env
   # Edit .env and update DATABASE_URL if needed
   ```

### Option 2: Use Docker (Alternative)

```powershell
docker run --name aura-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=aura_db -p 5432:5432 -d postgres:17
```

### Initialize Database with Sample Data

```powershell
cd aura-api
python scripts/init_db.py
```

This will:
- Create all database tables
- Add 5 monitoring stations (Connaught Place, Anand Vihar, RK Puram, Dwarka, Rohini)
- Generate 60 days of hourly AQI readings
- Add source contribution data
- Create 72-hour forecasts
- Add sample alerts

**Expected output:**
```
==================================================
Aura Database Initialization
==================================================
Creating database tables...
✓ Tables created successfully

Seeding locations...
✓ Added 5 locations

Seeding AQI readings...
  ✓ Added readings for Connaught Place
  ✓ Added readings for Anand Vihar
  ...
✓ Added 7200 AQI readings

✓ Database initialization completed successfully!
==================================================
```

---

## 🖥️ Backend Setup & Running

### 1. Configuration

Create `.env` file (already has `.env.example`):
```powershell
cd aura-api
```

Verify `.env` contents:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aura_db
SECRET_KEY=your-secret-key-here
API_VERSION=v1
DEBUG=True
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### 2. Start Backend Server

```powershell
cd aura-api
uvicorn app.main:app --reload --port 8000
```

**Verify it's working:**
- Open browser: http://localhost:8000
- API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health

**Test API endpoints:**
```powershell
# Get locations
curl http://localhost:8000/api/v1/locations

# Get current AQI
curl "http://localhost:8000/api/v1/aqi/now?lat=28.6139&lon=77.2090"

# Get map stations
curl http://localhost:8000/api/v1/aqi/map

# Get time series data
curl "http://localhost:8000/api/v1/aqi/timeseries?location_id=1&days=30"

# Get source contribution
curl "http://localhost:8000/api/v1/sources/latest?location_id=1"

# Get forecast
curl "http://localhost:8000/api/v1/forecast/72h?location_id=1"
```

---

## 🎨 Frontend Setup & Running

### 1. Configuration

`.env.local` file already created with:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 2. Start Frontend Server

```powershell
cd aura-dashboard
npm run dev
```

**Access dashboard:**
- Main dashboard: http://localhost:3000/dashboard
- OR: http://localhost:3001/dashboard (if 3000 is busy)

---

## 🧪 Testing the Full Stack

### 1. Start Both Servers

**Terminal 1 - Backend:**
```powershell
cd aura-api
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```powershell
cd aura-dashboard
npm run dev
```

### 2. Verify Data Flow

1. Open http://localhost:3000/dashboard
2. You should see:
   - ✅ Real-time AQI values from API
   - ✅ 5 stations on the Leaflet map
   - ✅ AQI trend chart with 30 days of data
   - ✅ Source contribution bar chart
   - ✅ Info cards with weather data
   - ✅ All data auto-refreshes (SWR)

3. Open browser DevTools → Network tab
   - Should see API calls to `http://localhost:8000/api/v1/*`
   - All should return 200 OK

---

## 📊 Data Architecture

### Database Models (SQLAlchemy)

1. **Location** - Monitoring stations
   - 5 stations in Delhi-NCR
   - Geospatial coordinates

2. **AQIReading** - Time-series air quality data
   - Hourly readings for 60 days
   - AQI, PM2.5, PM10, NO2, SO2, CO, O3
   - Weather data (temp, humidity, wind)

3. **SourceContribution** - AI pollution source analysis
   - Daily source breakdown
   - Stubble burning, vehicular, industrial, dust, other

4. **Forecast** - 72-hour AQI predictions
   - ML model predictions
   - Confidence intervals

5. **Alert** - Air quality alerts
   - Critical, warning, info levels
   - Active/inactive status

### API Endpoints

```
GET /api/v1/locations              → All monitoring stations
GET /api/v1/aqi/now                → Real-time AQI
GET /api/v1/aqi/timeseries         → Historical data for charts
GET /api/v1/aqi/map                → Map station data
GET /api/v1/sources/latest         → Current source contribution
GET /api/v1/forecast/72h           → 72-hour forecast
GET /api/v1/alerts                 → Active alerts
```

### Frontend Data Flow

1. **SWR Hooks** (`hooks/useAQI.ts`):
   - Auto-fetch data on component mount
   - Auto-refresh at intervals (1min for AQI, 5min for charts)
   - Automatic error handling and retries

2. **API Client** (`lib/api.ts`):
   - Centralized API communication
   - Type-safe with TypeScript interfaces

3. **Components**:
   - Accept data as props
   - Show loading states
   - Render charts with ECharts
   - Display map with Leaflet

---

## 🛠️ Development Workflow

### Making Changes

**Backend Changes:**
1. Edit files in `aura-api/app/`
2. Server auto-reloads (if using `--reload`)
3. Test at http://localhost:8000/docs

**Frontend Changes:**
1. Edit files in `aura-dashboard/`
2. Next.js hot-reloads automatically
3. Check browser console for errors

### Adding New API Endpoints

1. Add route in `aura-api/app/routers/`
2. Add to `main.py` router includes
3. Update TypeScript types in `aura-dashboard/lib/api.ts`
4. Create hook in `aura-dashboard/hooks/useAQI.ts`
5. Use in components

---

## 🚨 Troubleshooting

### "Database connection failed"
- Check PostgreSQL is running: `pg_isready -U postgres`
- Verify `.env` DATABASE_URL is correct
- Ensure `aura_db` database exists

### "Port 8000 already in use"
```powershell
# Find and kill process
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### "Module not found" errors (Frontend)
```powershell
cd aura-dashboard
npm install
```

### "Module not found" errors (Backend)
```powershell
cd aura-api
pip install -r requirements.txt
```

### Charts not loading
- Open DevTools → Console
- Check for "Can't get DOM width" errors
- Components have built-in 100ms delay for initialization

### Map not showing
- Check browser console for Leaflet errors
- Verify internet connection (loads tiles from OpenStreetMap)

---

## 📈 Next Steps for Production

1. **Database:**
   - Add TimescaleDB extension for time-series optimization
   - Add PostGIS for geospatial queries
   - Set up automated backups

2. **ML Models:**
   - Train forecasting model with real data
   - Implement source apportionment model
   - Add model versioning

3. **ETL Pipeline:**
   - Configure Prefect for CPCB data ingestion
   - Set up scheduled flows
   - Add data validation

4. **Infrastructure:**
   - Deploy to GCP with Terraform
   - Set up Kubernetes cluster
   - Configure monitoring (Prometheus, Grafana)

5. **Features:**
   - WebSocket real-time updates
   - User authentication
   - Alert notifications
   - Mobile app integration

---

## 📝 Current File Structure

```
Delhi-pollution-dash-sih/
├── aura-api/                  # Backend API
│   ├── app/
│   │   ├── routers/           # API endpoints (✅ Complete)
│   │   ├── models/            # Database models (✅ Complete)
│   │   ├── schemas/           # Pydantic schemas (✅ Complete)
│   │   ├── main.py            # FastAPI app (✅ Complete)
│   │   ├── database.py        # DB connection (✅ Complete)
│   │   └── config.py          # Configuration (✅ Complete)
│   ├── scripts/
│   │   └── init_db.py         # Database initialization (✅ Complete)
│   ├── requirements.txt       # Python dependencies (✅ Complete)
│   └── .env.example           # Environment template (✅ Complete)
│
├── aura-dashboard/            # Frontend Dashboard
│   ├── app/
│   │   ├── dashboard/page.tsx # Main dashboard (✅ Complete)
│   │   ├── layout.tsx         # App layout (✅ Complete)
│   │   └── globals.css        # Custom CSS (✅ Complete)
│   ├── components/
│   │   ├── charts/            # ECharts components (✅ Complete)
│   │   ├── maps/              # Leaflet map (✅ Complete)
│   │   ├── dashboard/         # Dashboard components (✅ Complete)
│   │   └── layout/            # Layout components (✅ Complete)
│   ├── lib/
│   │   └── api.ts             # API client (✅ Complete)
│   ├── hooks/
│   │   └── useAQI.ts          # SWR data hooks (✅ Complete)
│   ├── package.json           # Node dependencies (✅ Complete)
│   └── .env.local             # Environment config (✅ Complete)
│
├── aura-etl/                  # ETL Pipeline (⚠️ Basic structure)
├── aura-ml-models/            # ML Models (⚠️ Basic structure)
└── infrastructure/            # Deployment (⚠️ Basic structure)
```

---

## ✅ Development Phase Completion Checklist

- [x] Project structure created
- [x] Backend API with all endpoints
- [x] Database models defined
- [x] Frontend dashboard with all components
- [x] Frontend-backend integration
- [x] Data fetching hooks with SWR
- [x] Custom CSS (no Tailwind)
- [x] Charts with ECharts
- [x] Map with Leaflet (OpenStreetMap)
- [x] Database initialization script
- [ ] **PostgreSQL installation (USER ACTION REQUIRED)**
- [ ] **Database initialization (USER ACTION REQUIRED)**
- [ ] **Start backend server (USER ACTION REQUIRED)**
- [ ] **Start frontend server (USER ACTION REQUIRED)**

---

## 🎯 Quick Start Commands (After PostgreSQL Setup)

```powershell
# 1. Initialize database
cd aura-api
python scripts/init_db.py

# 2. Start backend (Terminal 1)
uvicorn app.main:app --reload --port 8000

# 3. Start frontend (Terminal 2)
cd aura-dashboard
npm run dev

# 4. Open browser
# http://localhost:3000/dashboard
```

---

**🎉 Once you complete the PostgreSQL setup and run these commands, your full-stack Aura-Delhi platform will be operational!**
