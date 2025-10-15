'use client'

import { useEffect, useRef, useState } from 'react'
import { MapStation } from '@/lib/api'

interface MapViewProps {
  stations?: MapStation[]
  isLoading?: boolean
}

export default function MapView({ stations, isLoading }: MapViewProps) {
  const mapRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient || !mapContainerRef.current || !stations || isLoading) return

    // Import Leaflet dynamically
    let L: any
    let map: any

    const initMap = async () => {
      // Dynamically import Leaflet
      L = (await import('leaflet')).default

      // Add Leaflet CSS
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='
        link.crossOrigin = ''
        document.head.appendChild(link)
      }

      // Fix default icon issue
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      // Initialize map only if container exists and map not already initialized
      if (mapContainerRef.current && !mapRef.current) {
        // Clear any existing content
        mapContainerRef.current.innerHTML = ''
        
        map = L.map(mapContainerRef.current, {
          center: [28.6139, 77.2090],
          zoom: 11,
          scrollWheelZoom: false,
          zoomControl: true,
        })

        mapRef.current = map

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map)

        // Add circle markers for each station from API data
        stations.forEach((station) => {
          const circle = L.circleMarker([station.latitude, station.longitude], {
            radius: 12,
            fillColor: station.color,
            fillOpacity: 0.8,
            color: '#fff',
            weight: 2,
          }).addTo(map)

          circle.bindPopup(`
            <div style="text-align: center; min-width: 120px; font-family: 'Google Sans', sans-serif;">
              <strong style="font-size: 14px; color: #1F2247;">${station.name}</strong><br />
              <div style="color: ${station.color}; font-weight: bold; font-size: 20px; margin: 8px 0;">
                AQI: ${station.current_aqi}
              </div>
              <span style="font-size: 12px; color: #666;">${station.category}</span>
            </div>
          `)
        })
      }
    }

    initMap()

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [isClient, stations, isLoading])

  if (!isClient || isLoading) {
    return (
      <div className="map-container">
        <div className="map-placeholder">
          <p>Loading Map...</p>
          <p>OpenStreetMap • Leaflet</p>
        </div>
      </div>
    )
  }

  return (
    <div className="map-container" style={{ height: '350px' }}>
      <div 
        ref={mapContainerRef} 
        style={{ height: '100%', width: '100%', borderRadius: '12px' }}
      />
    </div>
  )
}
