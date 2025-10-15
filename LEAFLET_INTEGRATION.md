# 🗺️ Leaflet Map Integration Guide

## ✅ Why Leaflet Instead of Mapbox?

**Mapbox v2+ requires API key and has licensing restrictions.**

**Leaflet.js is:**
- ✅ **100% Free & Open Source**
- ✅ **No API Key Required**
- ✅ **Works with OpenStreetMap** (free tiles)
- ✅ **Lightweight** (~42KB)
- ✅ **Feature-rich** (markers, popups, layers)
- ✅ **Mobile-friendly**
- ✅ **No usage limits**

---

## 🚀 What's Installed

```json
{
  "leaflet": "^1.9.4",           // Core Leaflet library
  "react-leaflet": "^4.2.1",     // React components
  "@types/leaflet": "^1.9.12"    // TypeScript types
}
```

**Tile Provider:** OpenStreetMap (completely free, no registration needed)

---

## 📍 Current Map Features

### MapView Component
Location: `components/maps/MapView.tsx`

**Features:**
- ✅ Centered on Delhi (28.6139, 77.2090)
- ✅ Zoom level 11 (city view)
- ✅ Marker with popup showing AQI data
- ✅ Dark theme compatible
- ✅ Client-side rendering (no SSR issues)
- ✅ Responsive design

**Code:**
```tsx
<MapContainer
  center={[28.6139, 77.2090]}
  zoom={11}
  style={{ height: '100%', width: '100%' }}
>
  <TileLayer
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    attribution='© OpenStreetMap'
  />
  <Marker position={[28.6139, 77.2090]}>
    <Popup>
      Delhi NCR - AQI: 389
    </Popup>
  </Marker>
</MapContainer>
```

---

## 🎨 Alternative Free Map Styles

### 1. **CartoDB Dark Matter** (Better for dark themes)
```tsx
<TileLayer
  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
  attribution='&copy; OpenStreetMap, &copy; CartoDB'
/>
```

### 2. **CartoDB Voyager** (Colorful)
```tsx
<TileLayer
  url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
  attribution='&copy; OpenStreetMap, &copy; CartoDB'
/>
```

### 3. **Stamen Toner** (Black & White)
```tsx
<TileLayer
  url="https://tiles.stadiamaps.com/tiles/stamen_toner/{z}/{x}/{y}{r}.png"
  attribution='&copy; Stamen Design, &copy; OpenStreetMap'
/>
```

### 4. **Satellite View** (Esri)
```tsx
<TileLayer
  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
  attribution='&copy; Esri'
/>
```

---

## 🎯 Adding Multiple AQI Markers

```tsx
const aqiStations = [
  { name: 'Delhi - Connaught Place', lat: 28.6139, lng: 77.2090, aqi: 389 },
  { name: 'Noida - Sector 62', lat: 28.6271, lng: 77.3717, aqi: 420 },
  { name: 'Gurugram - Cyber City', lat: 28.4948, lng: 77.0826, aqi: 350 },
]

return (
  <MapContainer center={[28.6139, 77.2090]} zoom={11}>
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    
    {aqiStations.map((station, idx) => (
      <Marker key={idx} position={[station.lat, station.lng]}>
        <Popup>
          <strong>{station.name}</strong><br />
          AQI: {station.aqi}
        </Popup>
      </Marker>
    ))}
  </MapContainer>
)
```

---

## 🎨 Color-Coded AQI Markers

### Custom Icon Based on AQI Level

```tsx
import L from 'leaflet'

const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return '#13CD3C'   // Good - Green
  if (aqi <= 100) return '#51CDE9'  // Moderate - Blue
  if (aqi <= 200) return '#FF6647'  // Unhealthy - Orange
  if (aqi <= 300) return '#9F2E6D'  // Very Unhealthy - Purple
  return '#FF2E6D'                   // Hazardous - Pink
}

const createCustomIcon = (aqi: number) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background: ${getAQIColor(aqi)};
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 3px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 12px;
        color: white;
      ">
        ${aqi}
      </div>
    `,
    iconSize: [30, 30],
  })
}

// Usage
<Marker 
  position={[28.6139, 77.2090]} 
  icon={createCustomIcon(389)}
>
  <Popup>AQI: 389</Popup>
</Marker>
```

---

## 🌡️ Heat Map Layer (for pollution visualization)

Install additional package:
```bash
npm install react-leaflet-heatmap-layer-v3
```

```tsx
import HeatmapLayer from 'react-leaflet-heatmap-layer-v3'

const heatmapData = [
  { lat: 28.6139, lng: 77.2090, intensity: 389 },
  { lat: 28.6271, lng: 77.3717, intensity: 420 },
  { lat: 28.4948, lng: 77.0826, intensity: 350 },
]

<MapContainer center={[28.6139, 77.2090]} zoom={11}>
  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
  
  <HeatmapLayer
    points={heatmapData}
    longitudeExtractor={m => m.lng}
    latitudeExtractor={m => m.lat}
    intensityExtractor={m => m.intensity}
    radius={25}
    blur={15}
    max={500}
    gradient={{
      0.0: '#13CD3C',
      0.2: '#51CDE9',
      0.4: '#FF6647',
      0.6: '#9F2E6D',
      1.0: '#FF2E6D',
    }}
  />
</MapContainer>
```

---

## 🎭 Circle Overlays for Coverage Areas

```tsx
import { Circle } from 'react-leaflet'

<Circle
  center={[28.6139, 77.2090]}
  radius={5000}  // 5km radius
  pathOptions={{
    color: '#FF6647',
    fillColor: '#FF6647',
    fillOpacity: 0.2,
  }}
>
  <Popup>High pollution zone</Popup>
</Circle>
```

---

## 🔄 Real-time Updates

```tsx
'use client'

import { useEffect, useState } from 'react'
import { useMap } from 'react-leaflet'

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap()
  
  useEffect(() => {
    map.flyTo(center, map.getZoom())
  }, [center, map])
  
  return null
}

// Usage in MapContainer
<MapContainer>
  <MapUpdater center={newCenter} />
  <TileLayer url="..." />
</MapContainer>
```

---

## 📱 Custom CSS for Dark Theme

Add to `globals.css`:

```css
/* Leaflet dark theme adjustments */
.leaflet-container {
  background: var(--card-bg);
}

.leaflet-popup-content-wrapper {
  background: var(--card-bg);
  color: var(--text-primary);
  border: 1px solid #2a2d5a;
}

.leaflet-popup-tip {
  background: var(--card-bg);
}

.leaflet-control-attribution {
  background: rgba(31, 34, 71, 0.8);
  color: var(--text-secondary);
}

.leaflet-control-zoom a {
  background: var(--card-bg);
  color: var(--text-primary);
  border: 1px solid #2a2d5a;
}

.leaflet-control-zoom a:hover {
  background: #2a2d5a;
}
```

---

## 🎯 GeoJSON Support (for Delhi boundaries)

```tsx
import { GeoJSON } from 'react-leaflet'

const delhiBoundary = {
  type: "Feature",
  properties: { name: "Delhi NCR" },
  geometry: {
    type: "Polygon",
    coordinates: [[
      [77.0, 28.4],
      [77.4, 28.4],
      [77.4, 28.9],
      [77.0, 28.9],
      [77.0, 28.4]
    ]]
  }
}

<GeoJSON
  data={delhiBoundary}
  style={{
    color: '#51CDE9',
    weight: 2,
    fillOpacity: 0.1,
  }}
/>
```

---

## 📊 Integration with Backend API

```tsx
'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function MapView() {
  const { data, error } = useSWR('/api/v1/aqi/map', fetcher, {
    refreshInterval: 300000, // Refresh every 5 minutes
  })

  return (
    <MapContainer center={[28.6139, 77.2090]} zoom={11}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      
      {data?.features?.map((station: any) => (
        <Marker
          key={station.id}
          position={[station.lat, station.lon]}
          icon={createCustomIcon(station.aqi)}
        >
          <Popup>
            <strong>{station.name}</strong><br />
            AQI: {station.aqi}<br />
            PM2.5: {station.pm25}<br />
            Updated: {new Date(station.timestamp).toLocaleString()}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
```

---

## 🚀 Performance Tips

1. **Lazy Load Maps**
   ```tsx
   const MapView = dynamic(() => import('./MapView'), { 
     ssr: false,
     loading: () => <div>Loading map...</div>
   })
   ```

2. **Cluster Markers** (for many points)
   ```bash
   npm install react-leaflet-cluster
   ```

3. **Debounce Map Events**
   ```tsx
   import { debounce } from 'lodash'
   
   const handleMapMove = debounce(() => {
     // Fetch new data
   }, 500)
   ```

---

## 📝 Summary

**Before:** Mapbox GL JS (requires API key, paid tiers)
**After:** Leaflet.js + OpenStreetMap (100% free, no limits)

**Benefits:**
- ✅ No API key management
- ✅ No rate limits
- ✅ No billing surprises
- ✅ Open source ecosystem
- ✅ Multiple free tile providers
- ✅ Extensive plugin library

**Trade-offs:**
- ❌ Slightly less modern styling than Mapbox
- ❌ No vector tiles (raster only)
- ✅ But: Perfect for this use case!

---

**The map is now running at:** http://localhost:3001/dashboard

Check the `components/maps/MapView.tsx` file to customize!
