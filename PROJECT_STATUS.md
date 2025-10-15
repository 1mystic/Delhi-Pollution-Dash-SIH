# Aura-Delhi Project Plan

## Current Status
✅ **COMPLETED**: Project foundation and scaffolding

### What's Been Created:

#### 1. **Frontend Dashboard** (`aura-dashboard/`)
- ✅ Next.js 16 project with TypeScript
- ✅ Tailwind CSS configuration (matches your design)
- ✅ Component structure:
  - Sidebar navigation
  - Header with search & notifications
  - Source selector (Stubble, Vehicular, Industrial, etc.)
  - Interactive charts (AQI Trend, Source Contribution, Monthly Average)
  - Map placeholder (ready for Mapbox integration)
  - Info cards
- ✅ Dark theme matching your `index.html` design

#### 2. **Backend API** (`aura-api/`)
- ✅ FastAPI application structure
- ✅ Router endpoints:
  - `/api/v1/aqi/now` - Current AQI
  - `/api/v1/aqi/timeseries` - Historical data
  - `/api/v1/sources/latest` - Source contribution
  - `/api/v1/forecast/72h` - 72-hour forecast
  - `/api/v1/alerts/ws` - WebSocket for real-time updates
- ✅ Configuration management
- ✅ Prometheus metrics integration

#### 3. **Data Pipeline** (`aura-etl/`)
- ✅ Prefect 3.0 flow structure
- ✅ CPCB data ingestion flow
- ✅ Task-based architecture (Extract → Transform → Validate → Load)
- ✅ Data validation framework

#### 4. **ML Models** (`aura-ml-models/`)
- ✅ Training scripts for:
  - AQI-Cast (Transformer-based forecasting)
  - SAM (Source Apportionment Model)
- ✅ PyTorch implementation
- ✅ Model serving setup

#### 5. **Infrastructure** (`infrastructure/`)
- ✅ Terraform configurations for GCP:
  - GKE cluster
  - Cloud SQL (PostgreSQL + TimescaleDB)
  - VPC & Networking
- ✅ Kubernetes deployment manifests

---

## Next Steps

### Phase 1: Setup & Installation (Sprint 1 - Week 1)

1. **Install Dashboard Dependencies**
   ```powershell
   cd aura-dashboard
   npm install
   npm run dev
   ```

2. **Install Backend Dependencies**
   ```powershell
   cd aura-api
   python -m venv venv
   .\venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Setup Database**
   - Install PostgreSQL 17 with TimescaleDB
   - Create database: `aura_delhi`
   - Run migrations

4. **Configure Environment Variables**
   - Copy `.env.example` to `.env` in each directory
   - Add API keys (Mapbox, CPCB, NASA)

### Phase 2: Development Priority (Sprint 1-2)

**Week 1:**
- ⬜ Set up PostgreSQL + TimescaleDB locally
- ⬜ Create database schema (Alembic migrations)
- ⬜ Integrate Mapbox GL JS in dashboard
- ⬜ Connect dashboard to backend API
- ⬜ Implement real data fetching with SWR

**Week 2:**
- ⬜ Build CPCB API connector
- ⬜ Implement data ingestion pipeline
- ⬜ Set up Redis for caching
- ⬜ Create WebSocket connection for real-time updates

### Phase 3: ML Model Development (Sprint 2-3)
- ⬜ Collect historical data
- ⬜ Train AQI forecasting model
- ⬜ Train source apportionment model
- ⬜ Set up model serving with KServe

### Phase 4: Mobile App (Sprint 4-5)
- ⬜ Initialize Flutter project
- ⬜ Design UI screens
- ⬜ Integrate with backend API
- ⬜ Implement push notifications

### Phase 5: Cloud Deployment (Sprint 6)
- ⬜ Deploy to GCP with Terraform
- ⬜ Set up CI/CD with GitHub Actions
- ⬜ Configure monitoring and alerts

---

## How to Run the Project

### 1. **Dashboard (Frontend)**
```powershell
cd aura-dashboard
npm install
npm run dev
```
Visit: http://localhost:3000

### 2. **API (Backend)**
```powershell
cd aura-api
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Visit: http://localhost:8000/docs

### 3. **ETL Pipeline**
```powershell
cd aura-etl
pip install -r requirements.txt
python flows/cpcb_ingestion.py
```

### 4. **ML Training**
```powershell
cd aura-ml-models
pip install -r requirements.txt
python train/train_forecasting.py
```

---

## Key Files to Review

1. **`aura-dashboard/app/dashboard/page.tsx`** - Main dashboard page
2. **`aura-dashboard/components/`** - All UI components
3. **`aura-api/app/main.py`** - FastAPI application
4. **`aura-api/app/routers/`** - API endpoints
5. **`aura-etl/flows/cpcb_ingestion.py`** - Data pipeline
6. **`infrastructure/terraform/main.tf`** - Cloud infrastructure

---

## Design System (From Your index.html)

Your design has been faithfully recreated with:
- ✅ Dark theme (#141736 background, #1F2247 cards)
- ✅ Google Sans font
- ✅ Color-coded sources:
  - 🔥 Stubble Burning: Orange (#FF6647)
  - 🚗 Vehicular: Blue (#51CDE9)
  - 🏭 Industrial: Purple (#9F2E6D)
  - 💨 Dust: Green (#13CD3C)
  - 📦 Other: Pink (#FF2E6D)
- ✅ Sidebar navigation
- ✅ Interactive charts with ECharts

---

## Need Help?

Each directory has its own README with detailed instructions:
- `aura-dashboard/README.md`
- `aura-api/README.md`
- `aura-etl/README.md`
- `aura-ml-models/README.md`
- `infrastructure/README.md`
