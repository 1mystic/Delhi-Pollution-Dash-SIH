'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import MapView from '@/components/maps/MapView'
import { useMapStations, useCurrentAQI } from '@/hooks/useAQI'
import { useMLForecast } from '@/hooks/useMLForecast'
import { MapPin, Navigation, TrendingUp, Clock } from 'lucide-react'

export default function MapPage() {
  const { data: stations, isLoading: stationsLoading } = useMapStations()
  const { data: currentAQI } = useCurrentAQI(28.6139, 77.2090)
  const [selectedStationId, setSelectedStationId] = useState<number | null>(null)
  const { data: forecast } = useMLForecast(selectedStationId || 1, 6)

  const getCategoryClass = (category: string) => {
    const classes: { [key: string]: string } = {
      'Good': 'good',
      'Satisfactory': 'satisfactory',
      'Moderate': 'moderate',
      'Poor': 'poor',
      'Very Poor': 'very-poor',
      'Severe': 'severe'
    }
    return classes[category] || 'moderate'
  }

  return (
    <div className="dashboard-container">
      <Sidebar activePage="Map" />
      
      <main className="main-content">
        <Header title="Air Quality Map" />
        
        <div className="content-area">
          {/* Map Stats */}
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Monitoring Stations</h3>
                <MapPin size={20} color="#51CDE9" />
              </div>
              <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#fff' }}>
                {stations?.length || 0}
              </p>
              <p style={{ fontSize: '12px', color: '#a0a8c2', marginTop: '4px' }}>
                Active in Delhi-NCR
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Avg AQI</h3>
                <Navigation size={20} color="#FF6647" />
              </div>
              <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#fff' }}>
                {stations && stations.length > 0 
                  ? Math.round(stations.reduce((sum: number, s: any) => sum + s.current_aqi, 0) / stations.length)
                  : '--'
                }
              </p>
              <p style={{ fontSize: '12px', color: '#a0a8c2', marginTop: '4px' }}>
                Across all stations
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Worst Location</h3>
                <MapPin size={20} color="#FF2E6D" />
              </div>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#fff', marginTop: '8px' }}>
                {stations && stations.length > 0
                  ? stations.reduce((max: any, s: any) => s.current_aqi > max.current_aqi ? s : max, stations[0]).name
                  : '--'
                }
              </p>
              <p style={{ fontSize: '12px', color: '#a0a8c2', marginTop: '4px' }}>
                Highest AQI reading
              </p>
            </div>
          </div>

          {/* Full Map and Forecast Panel */}
          <div className="grid grid-cols-3 gap-6" style={{ marginBottom: '24px' }}>
            {/* Map - 2 columns */}
            <div className="card" style={{ gridColumn: 'span 2' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>
                Interactive Station Map
              </h3>
              <div style={{ height: '600px' }}>
                <MapView 
                  stations={stations}
                  isLoading={stationsLoading}
                />
              </div>
            </div>

            {/* Forecast Panel - 1 column */}
            <div className="card">
              <h3 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp size={18} color="#51CDE9" />
                Next 6 Hours Forecast
              </h3>

              {/* Station selector */}
              <select
                value={selectedStationId || ''}
                onChange={(e) => setSelectedStationId(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '16px',
                  backgroundColor: '#2a2d5a',
                  border: '1px solid #3a3d6a',
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '14px'
                }}
              >
                <option value="">Select station...</option>
                {stations?.map((station: any) => (
                  <option key={station.id} value={station.id}>
                    {station.name}
                  </option>
                ))}
              </select>

              {/* Forecast cards */}
              {forecast && forecast.forecast && forecast.forecast.length > 0 ? (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {forecast.forecast.slice(0, 6).map((item: any, idx: number) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        backgroundColor: '#2a2d5a',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderLeft: `3px solid ${
                          item.aqi <= 50 ? '#13CD3C' :
                          item.aqi <= 100 ? '#51CDE9' :
                          item.aqi <= 200 ? '#FF9F40' :
                          item.aqi <= 300 ? '#FF6647' :
                          item.aqi <= 400 ? '#FF2E6D' : '#9F2E6D'
                        }`
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <Clock size={14} color="#a0a8c2" />
                          <span style={{ fontSize: '13px', color: '#a0a8c2' }}>
                            {item.hour}h from now
                          </span>
                        </div>
                        <span className={`aqi-badge ${getCategoryClass(item.category)}`}>
                          {item.category}
                        </span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                          {Math.round(item.aqi)}
                        </div>
                        <div style={{ fontSize: '11px', color: '#a0a8c2' }}>AQI</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ 
                  padding: '40px 20px', 
                  textAlign: 'center', 
                  color: '#a0a8c2',
                  backgroundColor: '#2a2d5a',
                  borderRadius: '8px'
                }}>
                  <p style={{ fontSize: '14px' }}>
                    {selectedStationId ? 'Loading forecast...' : 'Select a station to view forecast'}
                  </p>
                </div>
              )}

              {/* Info note */}
              <div style={{
                marginTop: '16px',
                padding: '12px',
                backgroundColor: '#1a1d42',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#a0a8c2'
              }}>
                💡 Click a station on the map or select from dropdown to view 6-hour forecast
              </div>
            </div>
          </div>

          {/* Station List */}
          <div className="card">
            <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>All Monitoring Stations</h3>
            
            {stationsLoading ? (
              <p style={{ color: '#a0a8c2', textAlign: 'center', padding: '40px' }}>
                Loading stations...
              </p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                {stations?.map((station: any) => (
                  <div
                    key={station.id}
                    style={{
                      padding: '16px',
                      backgroundColor: '#2a2d5a',
                      borderRadius: '8px',
                      borderLeft: `4px solid ${station.color}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <h4 style={{ color: '#fff', fontSize: '16px', marginBottom: '8px' }}>
                        {station.name}
                      </h4>
                      <p style={{ fontSize: '12px', color: '#a0a8c2' }}>
                        {station.latitude.toFixed(4)}, {station.longitude.toFixed(4)}
                      </p>
                      <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                        {station.category}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '32px', fontWeight: 'bold', color: station.color }}>
                        {station.current_aqi}
                      </p>
                      <p style={{ fontSize: '11px', color: '#a0a8c2' }}>AQI</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
