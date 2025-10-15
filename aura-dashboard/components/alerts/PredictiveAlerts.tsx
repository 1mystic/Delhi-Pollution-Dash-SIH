'use client'

import { MLForecast } from '@/lib/api'
import { AlertTriangle, TrendingUp, Clock, Wind } from 'lucide-react'

interface PredictiveAlertsProps {
  forecast: MLForecast | undefined
  currentAQI: number | undefined
}

export default function PredictiveAlerts({ forecast, currentAQI }: PredictiveAlertsProps) {
  if (!forecast?.forecast || forecast.forecast.length === 0) {
    return (
      <div style={{ 
        padding: '20px', 
        textAlign: 'center', 
        color: '#a0a8c2',
        backgroundColor: '#2a2d5a',
        borderRadius: '8px'
      }}>
        <p>No forecast data available for predictive alerts</p>
      </div>
    )
  }

  const generatePredictiveAlerts = () => {
    const alerts = []
    const current = currentAQI || forecast.forecast[0].aqi

    // Check for significant worsening in next 6 hours
    const next6Hours = forecast.forecast.slice(0, 6)
    const maxNext6 = Math.max(...next6Hours.map(f => f.aqi))
    
    if (maxNext6 > current + 50) {
      const peakHour = next6Hours.find(f => f.aqi === maxNext6)
      alerts.push({
        id: 'worsening-6h',
        severity: maxNext6 > 300 ? 'critical' : 'warning',
        title: 'Air Quality Will Worsen',
        message: `AQI expected to reach ${Math.round(maxNext6)} in ${peakHour?.hour || 6} hours`,
        time: `In ${peakHour?.hour || 6} hours`,
        icon: TrendingUp,
        color: maxNext6 > 300 ? '#FF2E6D' : '#FF6647'
      })
    }

    // Check for crossing category thresholds
    const willCrossVeryPoor = forecast.forecast.some(f => f.aqi > 300 && current <= 300)
    if (willCrossVeryPoor) {
      const hour = forecast.forecast.find(f => f.aqi > 300)?.hour
      alerts.push({
        id: 'cross-very-poor',
        severity: 'critical',
        title: 'Very Poor AQI Expected',
        message: `Air quality will cross into "Very Poor" category`,
        time: `In ${hour} hours`,
        icon: AlertTriangle,
        color: '#FF2E6D'
      })
    }

    // Check for sustained high AQI
    const sustainedHigh = forecast.forecast.slice(0, 12).filter(f => f.aqi > 200).length
    if (sustainedHigh >= 8) {
      alerts.push({
        id: 'sustained-high',
        severity: 'warning',
        title: 'Prolonged Poor Air Quality',
        message: `AQI will remain above 200 for ${sustainedHigh} hours`,
        time: 'Next 12 hours',
        icon: Clock,
        color: '#FF9F40'
      })
    }

    // Check for improvement opportunity
    const willImprove = forecast.forecast.slice(6, 12).some(f => f.aqi < current - 50)
    if (willImprove && current > 150) {
      const hour = forecast.forecast.slice(6).find(f => f.aqi < current - 50)?.hour
      alerts.push({
        id: 'improvement',
        severity: 'info',
        title: 'Air Quality Will Improve',
        message: `Better outdoor conditions expected later`,
        time: `In ${hour} hours`,
        icon: Wind,
        color: '#13CD3C'
      })
    }

    // Check for nighttime spike
    const nightHours = forecast.forecast.filter(f => f.hour >= 20 || f.hour <= 6)
    const nightSpike = nightHours.some(f => f.aqi > current + 40)
    if (nightSpike) {
      alerts.push({
        id: 'night-spike',
        severity: 'warning',
        title: 'Nighttime AQI Spike Expected',
        message: 'Air quality typically worsens at night due to temperature inversion',
        time: 'Tonight',
        icon: Clock,
        color: '#FF6647'
      })
    }

    return alerts
  }

  const alerts = generatePredictiveAlerts()

  if (alerts.length === 0) {
    return (
      <div style={{
        padding: '24px',
        backgroundColor: '#2a2d5a',
        borderRadius: '12px',
        border: '2px solid #13CD3C',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>✅</div>
        <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#13CD3C' }}>
          No Alerts Expected
        </h3>
        <p style={{ fontSize: '14px', color: '#a0a8c2' }}>
          Air quality forecast looks stable for the next 24 hours
        </p>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {alerts.map(alert => (
        <div
          key={alert.id}
          style={{
            padding: '20px',
            backgroundColor: '#2a2d5a',
            borderRadius: '12px',
            borderLeft: `4px solid ${alert.color}`,
            display: 'flex',
            gap: '16px',
            alignItems: 'flex-start',
            transition: 'transform 0.2s, box-shadow 0.2s',
            cursor: 'pointer'
          }}
          className="predictive-alert-card"
        >
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: `${alert.color}20`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <alert.icon size={24} color={alert.color} />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#fff' }}>
                {alert.title}
              </h4>
              <span style={{
                fontSize: '12px',
                color: alert.color,
                backgroundColor: `${alert.color}20`,
                padding: '4px 10px',
                borderRadius: '6px',
                fontWeight: '600'
              }}>
                {alert.time}
              </span>
            </div>
            <p style={{ fontSize: '14px', color: '#a0a8c2', lineHeight: '1.5' }}>
              {alert.message}
            </p>
            <div style={{
              marginTop: '12px',
              padding: '8px 12px',
              backgroundColor: '#1a1d42',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#a0a8c2'
            }}>
              💡 <b>Recommendation:</b> {getRecommendation(alert.id)}
            </div>
          </div>
        </div>
      ))}

      <style jsx>{`
        .predictive-alert-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  )
}

function getRecommendation(alertId: string): string {
  const recommendations: { [key: string]: string } = {
    'worsening-6h': 'Plan outdoor activities for earlier in the day. Sensitive groups should limit prolonged outdoor exposure.',
    'cross-very-poor': 'Avoid outdoor activities. Keep windows closed. Use air purifiers indoors.',
    'sustained-high': 'Stay indoors as much as possible. Wear N95 masks if going outside is necessary.',
    'improvement': 'Good time for outdoor activities and ventilation. Open windows to refresh indoor air.',
    'night-spike': 'Complete outdoor exercise before evening. Keep bedroom windows closed at night.'
  }
  return recommendations[alertId] || 'Monitor AQI levels and adjust outdoor activities accordingly.'
}
