# Aura Dashboard - Policy Maker Interface

Real-time air quality analytics dashboard for policymakers and administrators.

## Features
- Real-time AQI monitoring across Delhi-NCR
- Source contribution analysis (Stubble Burning, Vehicular, Industrial, etc.)
- Intervention effectiveness tracking
- AI-powered forecasting
- Interactive geospatial maps
- Historical trend analysis

## Tech Stack
- Next.js 16 (App Router)
- TypeScript
- **Custom CSS** (no framework dependencies)
- Apache ECharts (Data Visualization)
- **Leaflet.js + OpenStreetMap** (Maps - 100% Free, No API Key!)
- SWR (Data Fetching)

## Getting Started

### Install Dependencies
```bash
npm install
```

### Environment Variables
Create a `.env.local` file:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws
```

### Development
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build for Production
```bash
npm run build
npm start
```

## Project Structure
```
aura-dashboard/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   ├── dashboard/         # Dashboard pages
│   └── api/               # API routes
├── components/            # React components
│   ├── charts/           # Chart components
│   ├── maps/             # Map components
│   └── ui/               # UI components
├── lib/                   # Utilities
│   ├── api.ts            # API client
│   └── utils.ts          # Helper functions
├── types/                 # TypeScript types
└── public/               # Static assets
```

## Design System
Based on the provided index.html mockup:
- Dark theme (--bg-dark: #141736)
- Card-based layout
- Google Sans font
- Color palette for pollution sources
- **Custom CSS architecture** (see globals.css)
- Responsive grid system
