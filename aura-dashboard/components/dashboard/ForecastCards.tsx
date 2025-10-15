'use client'

import type { MLForecast, CurrentAQI } from '@/lib/api'

interface ForecastCardsProps {
  currentAQI?: CurrentAQI | null
  forecast: MLForecast
}

export default function ForecastCards({ currentAQI, forecast }: ForecastCardsProps) {
  // Calculate statistics
  const maxAQI = Math.max(...forecast.forecast.map(p => p.aqi))
  const minAQI = Math.min(...forecast.forecast.map(p => p.aqi))
  const avgAQI = Math.round(forecast.forecast.reduce((sum, p) => sum + p.aqi, 0) / forecast.forecast.length)
  
  // Find peak time
  const peakPoint = forecast.forecast.find(p => p.aqi === maxAQI)
  const peakTime = peakPoint ? new Date(peakPoint.timestamp).toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  }) : 'N/A'

  // Calculate trend
  const firstHalfAvg = forecast.forecast.slice(0, 12).reduce((sum, p) => sum + p.aqi, 0) / 12
  const secondHalfAvg = forecast.forecast.slice(12).reduce((sum, p) => sum + p.aqi, 0) / (forecast.forecast.length - 12)
  const trend = secondHalfAvg > firstHalfAvg ? 'worsening' : secondHalfAvg < firstHalfAvg ? 'improving' : 'stable'

  return (
    <div className="forecast-cards">
      {/* Current AQI */}
      {currentAQI && (
        <div className="forecast-card current">
          <div className="card-header">
            <span className="card-icon">📍</span>
            <span className="card-label">Current AQI</span>
          </div>
          <div className="card-value">{currentAQI.aqi}</div>
          <div className={`card-category ${getCategoryClass(currentAQI.category)}`}>
            {currentAQI.category}
          </div>
          <div className="card-footer">
            <span>Right now</span>
          </div>
        </div>
      )}

      {/* Next Hour Forecast */}
      <div className="forecast-card next-hour">
        <div className="card-header">
          <span className="card-icon">🕐</span>
          <span className="card-label">Next Hour</span>
        </div>
        <div className="card-value">{forecast.forecast[0]?.aqi || 'N/A'}</div>
        <div className={`card-category ${getCategoryClass(forecast.forecast[0]?.category)}`}>
          {forecast.forecast[0]?.category || 'Unknown'}
        </div>
        <div className="card-footer">
          <span>
            {currentAQI && forecast.forecast[0] && (
              <>
                {forecast.forecast[0].aqi > currentAQI.aqi ? (
                  <span className="trend-up">↑ {forecast.forecast[0].aqi - currentAQI.aqi}</span>
                ) : forecast.forecast[0].aqi < currentAQI.aqi ? (
                  <span className="trend-down">↓ {currentAQI.aqi - forecast.forecast[0].aqi}</span>
                ) : (
                  <span className="trend-stable">→ No change</span>
                )}
              </>
            )}
          </span>
        </div>
      </div>

      {/* Peak AQI */}
      <div className="forecast-card peak">
        <div className="card-header">
          <span className="card-icon">📈</span>
          <span className="card-label">Peak AQI</span>
        </div>
        <div className="card-value">{maxAQI}</div>
        <div className={`card-category ${getCategoryClass(peakPoint?.category)}`}>
          Expected at {peakTime}
        </div>
        <div className="card-footer">
          <span>Highest in 24h</span>
        </div>
      </div>

      {/* Best AQI */}
      <div className="forecast-card best">
        <div className="card-header">
          <span className="card-icon">🌱</span>
          <span className="card-label">Best AQI</span>
        </div>
        <div className="card-value">{minAQI}</div>
        <div className={`card-category ${getCategoryClass(forecast.forecast.find(p => p.aqi === minAQI)?.category)}`}>
          {forecast.forecast.find(p => p.aqi === minAQI)?.category || 'Unknown'}
        </div>
        <div className="card-footer">
          <span>Lowest in 24h</span>
        </div>
      </div>

      {/* Average AQI */}
      <div className="forecast-card average">
        <div className="card-header">
          <span className="card-icon">📊</span>
          <span className="card-label">24h Average</span>
        </div>
        <div className="card-value">{avgAQI}</div>
        <div className="card-category">
          Trend: <span className={`trend-${trend}`}>{trend}</span>
        </div>
        <div className="card-footer">
          <span>Overall forecast</span>
        </div>
      </div>

      <style jsx>{`
        .forecast-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .forecast-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .forecast-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        .forecast-card.current {
          border-left: 4px solid #667eea;
        }

        .forecast-card.next-hour {
          border-left: 4px solid #3b82f6;
        }

        .forecast-card.peak {
          border-left: 4px solid #ef4444;
        }

        .forecast-card.best {
          border-left: 4px solid #10b981;
        }

        .forecast-card.average {
          border-left: 4px solid #f59e0b;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .card-icon {
          font-size: 1.5rem;
        }

        .card-label {
          font-size: 0.9rem;
          color: #64748b;
          font-weight: 500;
        }

        .card-value {
          font-size: 2.5rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.5rem;
        }

        .card-category {
          font-size: 0.9rem;
          font-weight: 600;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          display: inline-block;
          margin-bottom: 0.75rem;
        }

        .card-category.good { background: #dcfce7; color: #166534; }
        .card-category.satisfactory { background: #dbeafe; color: #1e40af; }
        .card-category.moderate { background: #fef3c7; color: #92400e; }
        .card-category.poor { background: #fed7aa; color: #9a3412; }
        .card-category.very-poor { background: #fecaca; color: #991b1b; }
        .card-category.severe { background: #e0e7ff; color: #3730a3; }

        .card-footer {
          font-size: 0.85rem;
          color: #94a3b8;
        }

        .trend-up {
          color: #dc2626;
          font-weight: 600;
        }

        .trend-down {
          color: #16a34a;
          font-weight: 600;
        }

        .trend-stable {
          color: #64748b;
          font-weight: 600;
        }

        .trend-worsening {
          color: #dc2626;
          font-weight: 600;
        }

        .trend-improving {
          color: #16a34a;
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}

function getCategoryClass(category?: string): string {
  if (!category) return 'moderate'
  const lower = category.toLowerCase()
  if (lower.includes('good')) return 'good'
  if (lower.includes('satisfactory')) return 'satisfactory'
  if (lower.includes('moderate')) return 'moderate'
  if (lower.includes('poor') && !lower.includes('very')) return 'poor'
  if (lower.includes('very poor')) return 'very-poor'
  if (lower.includes('severe')) return 'severe'
  return 'moderate'
}
