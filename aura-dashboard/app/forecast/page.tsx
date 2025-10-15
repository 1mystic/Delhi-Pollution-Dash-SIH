'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import { useMLForecast, useMLMetrics, useMLHealth } from '@/hooks/useMLForecast'
import { useCurrentAQI } from '@/hooks/useAQI'
import ForecastChart from '@/components/charts/ForecastChart'
import ForecastCards from '@/components/dashboard/ForecastCards'

export default function ForecastPage() {
  const [selectedLocationId, setSelectedLocationId] = useState(1)
  const [forecastHours, setForecastHours] = useState(24)

  // Fetch data
  const { data: forecast, isLoading: forecastLoading, error: forecastError } = useMLForecast(selectedLocationId, forecastHours)
  const { data: mlMetrics } = useMLMetrics()
  const { data: mlHealth } = useMLHealth()
  const { data: currentAQI } = useCurrentAQI(28.6139, 77.2090)

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Header title="AI-Powered AQI Forecast" subtitle="24-Hour Predictions powered by LSTM Neural Network" />
        
        {/* ML Service Status */}
        <div className="status-banner">
          <div className="status-indicator">
            <span className={`status-dot ${mlHealth?.model_loaded ? 'active' : 'inactive'}`}></span>
            <span className="status-text">
              {mlHealth?.model_loaded ? 'ML Model: Active' : 'ML Model: Loading...'}
            </span>
          </div>
          {mlMetrics && (
            <div className="model-metrics">
              <span className="metric">
                MAE: <strong>{mlMetrics.metrics.mae.toFixed(2)}</strong> AQI points
              </span>
              <span className="metric">
                R² Score: <strong>{mlMetrics.metrics.r2.toFixed(3)}</strong>
              </span>
              <span className="metric">
                Model: <strong>{mlMetrics.model_type}</strong>
              </span>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="forecast-controls">
          <div className="control-group">
            <label htmlFor="location-select">Select Location:</label>
            <select 
              id="location-select"
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(Number(e.target.value))}
              className="location-select"
            >
              <option value={1}>Anand Vihar</option>
              <option value={2}>Ashok Vihar</option>
              <option value={3}>IGI Airport T3</option>
              <option value={4}>Dwarka Sector-8</option>
              <option value={5}>Dr. Karni Singh Shooting Range</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="hours-select">Forecast Duration:</label>
            <select 
              id="hours-select"
              value={forecastHours}
              onChange={(e) => setForecastHours(Number(e.target.value))}
              className="hours-select"
            >
              <option value={6}>6 Hours</option>
              <option value={12}>12 Hours</option>
              <option value={24}>24 Hours (Full Day)</option>
            </select>
          </div>
        </div>

        {/* Error State */}
        {forecastError && (
          <div className="error-banner">
            <h3>⚠️ Unable to Load Forecast</h3>
            <p>Please ensure the ML service is running on port 8001.</p>
            <code>cd aura-ml-models && uvicorn serve.model_server:app --port 8001</code>
          </div>
        )}

        {/* Loading State */}
        {forecastLoading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Generating AI forecast...</p>
          </div>
        )}

        {/* Forecast Display */}
        {forecast && !forecastLoading && (
          <>
            {/* Current vs Predicted */}
            <ForecastCards 
              currentAQI={currentAQI}
              forecast={forecast}
            />

            {/* Forecast Chart */}
            <div className="chart-container">
              <ForecastChart 
                forecast={forecast}
                currentAQI={currentAQI}
              />
            </div>

            {/* Forecast Details Table */}
            <div className="forecast-table-container">
              <h3>Hourly Forecast Details</h3>
              <div className="table-wrapper">
                <table className="forecast-table">
                  <thead>
                    <tr>
                      <th>Hour</th>
                      <th>Time</th>
                      <th>AQI</th>
                      <th>Category</th>
                      <th>Change</th>
                      <th>Health Impact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {forecast.forecast.map((point, index) => {
                      const prevAQI = index === 0 
                        ? currentAQI?.aqi || point.aqi 
                        : forecast.forecast[index - 1].aqi
                      const change = point.aqi - prevAQI
                      const changeClass = change > 0 ? 'increase' : change < 0 ? 'decrease' : 'stable'
                      
                      return (
                        <tr key={point.hour}>
                          <td>{point.hour}h</td>
                          <td>{new Date(point.timestamp).toLocaleTimeString('en-US', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}</td>
                          <td>
                            <span className={`aqi-badge ${getCategoryClass(point.category)}`}>
                              {point.aqi}
                            </span>
                          </td>
                          <td>
                            <span className={`category-badge ${getCategoryClass(point.category)}`}>
                              {point.category}
                            </span>
                          </td>
                          <td>
                            <span className={`change-indicator ${changeClass}`}>
                              {change > 0 ? '↑' : change < 0 ? '↓' : '→'} {Math.abs(change).toFixed(0)}
                            </span>
                          </td>
                          <td className="health-impact">
                            {getHealthImpact(point.category)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Model Info */}
            <div className="model-info">
              <h4>About This Forecast</h4>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Model:</span>
                  <span className="info-value">{forecast.model_version}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Generated:</span>
                  <span className="info-value">
                    {new Date(forecast.generated_at).toLocaleString()}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Accuracy:</span>
                  <span className="info-value">
                    ±{mlMetrics?.metrics.mae.toFixed(1)} AQI points (avg error)
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Based on:</span>
                  <span className="info-value">7 days of historical data</span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <style jsx>{`
        .status-banner {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 1rem 1.5rem;
          border-radius: 12px;
          margin-bottom: 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .status-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        .status-dot.active {
          background: #4ade80;
        }

        .status-dot.inactive {
          background: #f87171;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .model-metrics {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .metric {
          font-size: 0.9rem;
        }

        .metric strong {
          font-weight: 600;
        }

        .forecast-controls {
          display: flex;
          gap: 2rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        .control-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .control-group label {
          font-size: 0.9rem;
          font-weight: 500;
          color: #64748b;
        }

        .location-select,
        .hours-select {
          padding: 0.6rem 1rem;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 1rem;
          min-width: 200px;
          cursor: pointer;
          background: white;
        }

        .error-banner {
          background: #fee2e2;
          border-left: 4px solid #dc2626;
          padding: 1.5rem;
          border-radius: 8px;
          margin-bottom: 2rem;
        }

        .error-banner h3 {
          color: #991b1b;
          margin-bottom: 0.5rem;
        }

        .error-banner p {
          color: #7f1d1d;
          margin-bottom: 0.5rem;
        }

        .error-banner code {
          background: #fef2f2;
          padding: 0.5rem;
          border-radius: 4px;
          display: block;
          margin-top: 0.5rem;
          font-size: 0.85rem;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          gap: 1rem;
        }

        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #e2e8f0;
          border-top-color: #667eea;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .chart-container {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          margin-bottom: 2rem;
        }

        .forecast-table-container {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          margin-bottom: 2rem;
        }

        .forecast-table-container h3 {
          margin-bottom: 1rem;
          color: #1e293b;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .forecast-table {
          width: 100%;
          border-collapse: collapse;
        }

        .forecast-table th {
          background: #f8fafc;
          padding: 0.75rem;
          text-align: left;
          font-weight: 600;
          color: #475569;
          border-bottom: 2px solid #e2e8f0;
        }

        .forecast-table td {
          padding: 0.75rem;
          border-bottom: 1px solid #e2e8f0;
        }

        .forecast-table tbody tr:hover {
          background: #f8fafc;
        }

        .aqi-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .category-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 500;
        }

        .good { background: #dcfce7; color: #166534; }
        .satisfactory { background: #dbeafe; color: #1e40af; }
        .moderate { background: #fef3c7; color: #92400e; }
        .poor { background: #fed7aa; color: #9a3412; }
        .very-poor { background: #fecaca; color: #991b1b; }
        .severe { background: #e0e7ff; color: #3730a3; }

        .change-indicator {
          font-weight: 600;
        }

        .change-indicator.increase { color: #dc2626; }
        .change-indicator.decrease { color: #16a34a; }
        .change-indicator.stable { color: #64748b; }

        .health-impact {
          font-size: 0.85rem;
          color: #64748b;
        }

        .model-info {
          background: #f8fafc;
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 2rem;
        }

        .model-info h4 {
          margin-bottom: 1rem;
          color: #1e293b;
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1rem;
        }

        .info-item {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem;
          background: white;
          border-radius: 8px;
        }

        .info-label {
          color: #64748b;
          font-size: 0.9rem;
        }

        .info-value {
          font-weight: 600;
          color: #1e293b;
        }
      `}</style>
    </div>
  )
}

function getCategoryClass(category: string): string {
  const lower = category.toLowerCase()
  if (lower.includes('good')) return 'good'
  if (lower.includes('satisfactory')) return 'satisfactory'
  if (lower.includes('moderate')) return 'moderate'
  if (lower.includes('poor') && !lower.includes('very')) return 'poor'
  if (lower.includes('very poor')) return 'very-poor'
  if (lower.includes('severe')) return 'severe'
  return 'moderate'
}

function getHealthImpact(category: string): string {
  const lower = category.toLowerCase()
  if (lower.includes('good')) return 'Minimal impact'
  if (lower.includes('satisfactory')) return 'Minor breathing discomfort to sensitive people'
  if (lower.includes('moderate')) return 'Breathing discomfort to people with lungs, asthma and heart diseases'
  if (lower.includes('poor') && !lower.includes('very')) return 'Breathing discomfort to most people on prolonged exposure'
  if (lower.includes('very poor')) return 'Respiratory illness on prolonged exposure'
  if (lower.includes('severe')) return 'Affects healthy people and seriously impacts those with existing diseases'
  return 'Monitor air quality'
}
