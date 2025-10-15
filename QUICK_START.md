# Quick Setup & Run Guide

## ✅ Fixed Issues:
1. ❌ Removed Tailwind CSS - Now using custom CSS
2. ❌ Fixed ECharts initialization errors
3. ❌ Fixed psycopg2-binary Windows build issue

---

## 🚀 Frontend (Dashboard)

### Step 1: Install Dependencies
```powershell
cd aura-dashboard
npm install
```

### Step 2: Run Development Server
```powershell
npm run dev
```

Visit: **http://localhost:3000/dashboard**

**✅ All components now use custom CSS (no Tailwind!)**

---

## 🔧 Backend (API)

### Step 1: Create Virtual Environment
```powershell
cd aura-api
python -m venv venv
.\venv\Scripts\activate
```

### Step 2: Install Dependencies
```powershell
pip install -r requirements.txt
```

**Note:** If you get errors with `psycopg`, try:
```powershell
pip install psycopg[binary]==3.2.3
```

### Step 3: Create .env File
```powershell
Copy-Item .env.example .env
```

Edit `.env` and update:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/aura_delhi
SECRET_KEY=your-very-long-secret-key-change-this-in-production
```

### Step 4: Run API Server
```powershell
uvicorn app.main:app --reload
```

Visit: **http://localhost:8000/docs**

---

## 🎨 Changes Made

### CSS Architecture
All components now use **custom CSS classes** from `globals.css`:

- `.dashboard-container` - Main layout
- `.sidebar` - Left navigation
- `.main-content` - Content area
- `.source-selector` - Source cards
- `.card` - Generic card
- `.chart-wrapper` - Chart containers
- `.header` - Top header
- `.info-cards` - Info grid

### ECharts Fix
Added client-side rendering check and 100ms delay to ensure DOM is ready:

```typescript
const [isClient, setIsClient] = useState(false)

useEffect(() => {
  setIsClient(true)
}, [])

useEffect(() => {
  if (!chartRef.current || !isClient) return
  
  const timer = setTimeout(() => {
    // Initialize chart
  }, 100)
}, [isClient])
```

### Database Fix
Changed from `psycopg2-binary` (has Windows build issues) to `psycopg[binary]` (psycopg3):

```python
# Old (problematic on Windows)
psycopg2-binary==2.9.9

# New (works on Windows)
psycopg[binary]==3.2.3
```

---

## 📱 Testing the Dashboard

1. Open http://localhost:3000/dashboard
2. You should see:
   - ✅ Dark theme (#141736 background)
   - ✅ Sidebar with icons
   - ✅ Source selector cards
   - ✅ Three ECharts (no errors!)
   - ✅ Map placeholder
   - ✅ Info cards

---

## 🐛 If You Still See Issues:

### Frontend Issues:
```powershell
cd aura-dashboard
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
npm run dev
```

### Backend Issues:
```powershell
cd aura-api
.\venv\Scripts\deactivate
Remove-Item -Recurse -Force venv
python -m venv venv
.\venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt
```

---

## 📊 Next Steps

1. **Set up PostgreSQL Database**
   - Install PostgreSQL 17
   - Create database: `aura_delhi`
   - Run migrations (coming soon)

2. **Get API Keys**
   - Mapbox: https://www.mapbox.com/
   - CPCB: (Government API)
   - NASA: https://api.nasa.gov/

3. **Connect Real Data**
   - Update API endpoints
   - Configure ETL pipeline
   - Train ML models

---

## 💡 Pro Tips

- Use **Chrome DevTools** to debug CSS
- Check **console** for JavaScript errors
- API docs at `/docs` show all endpoints
- Use **Postman** or **Thunder Client** to test API

---

Need help? Check the individual README files in each directory!
