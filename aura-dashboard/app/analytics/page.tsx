'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import { useCurrentAQI, useTimeSeriesData, useSourceContribution, useMapStations } from '@/hooks/useAQI'
import { useMLSourceAttribution, useMLMetrics } from '@/hooks/useMLForecast'
import SourceAttributionChart from '@/components/charts/SourceAttributionChart'
import { TrendingDown, TrendingUp, AlertTriangle, Activity, Target } from 'lucide-react'

export default function AnalyticsPage() {
  const [selectedLocationId, setSelectedLocationId] = useState(1)
  const { data: currentAQI } = useCurrentAQI(28.6139, 77.2090)
  const { data: timeSeriesData } = useTimeSeriesData(selectedLocationId, 30)
  const { data: sourceData } = useSourceContribution(selectedLocationId)
  const { data: mlSourceData, isLoading: mlSourceLoading } = useMLSourceAttribution(selectedLocationId)
  const { data: mlMetrics } = useMLMetrics()

  // Calculate analytics
  const getAQITrend = () => {
    if (!timeSeriesData?.data || timeSeriesData.data.length < 2) return { direction: 'stable', percentage: 0 }
    
    const recent = timeSeriesData.data.slice(-7).map(d => d.aqi)
    const previous = timeSeriesData.data.slice(-14, -7).map(d => d.aqi)
    
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length
    const previousAvg = previous.reduce((a, b) => a + b, 0) / previous.length
    
    const change = ((recentAvg - previousAvg) / previousAvg) * 100
    
    return {
      direction: change > 5 ? 'up' : change < -5 ? 'down' : 'stable',
      percentage: Math.abs(Math.round(change))
    }
  }

  const trend = getAQITrend()

  return (
    <div className="dashboard-container">
      <Sidebar activePage="Analytics" />
      
      <main className="main-content">
        <Header title="Analytics & Insights" />
        
        <div className="content-area">
          {/* Key Metrics */}
          <div className="grid grid-cols-4 gap-6 mb-6">
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Current AQI</h3>
                <Activity size={20} color="#FF2E6D" />
              </div>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fff' }}>
                {currentAQI?.aqi || '--'}
              </p>
              <p style={{ fontSize: '12px', color: '#a0a8c2', marginTop: '8px' }}>
                {currentAQI?.category || 'Loading...'}
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>7-Day Trend</h3>
                {trend.direction === 'up' ? (
                  <TrendingUp size={20} color="#FF6647" />
                ) : trend.direction === 'down' ? (
                  <TrendingDown size={20} color="#13CD3C" />
                ) : (
                  <Activity size={20} color="#51CDE9" />
                )}
              </div>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fff' }}>
                {trend.percentage}%
              </p>
              <p style={{ fontSize: '12px', color: '#a0a8c2', marginTop: '8px' }}>
                {trend.direction === 'up' ? 'Worsening' : trend.direction === 'down' ? 'Improving' : 'Stable'}
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Primary Source</h3>
                <AlertTriangle size={20} color="#FF6647" />
              </div>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff', marginTop: '8px' }}>
                {sourceData?.sources && Object.entries(sourceData.sources).sort((a, b) => b[1] - a[1])[0]?.[0].replace('_', ' ') || '--'}
              </p>
              <p style={{ fontSize: '12px', color: '#a0a8c2', marginTop: '8px' }}>
                {sourceData?.sources && Math.round(Object.entries(sourceData.sources).sort((a, b) => b[1] - a[1])[0]?.[1] || 0)}% contribution
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Data Points</h3>
                <Activity size={20} color="#51CDE9" />
              </div>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fff' }}>
                {timeSeriesData?.data?.length || 0}
              </p>
              <p style={{ fontSize: '12px', color: '#a0a8c2', marginTop: '8px' }}>
                Last 30 days
              </p>
            </div>
          </div>

          {/* ML Source Attribution - NEW */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '18px' }}>ML Source Attribution</h3>
                <Target size={20} color="#9F2E6D" />
              </div>
              <SourceAttributionChart data={mlSourceData} isLoading={mlSourceLoading} />
            </div>

            <div className="card">
              <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>Model Performance</h3>
              
              {mlMetrics ? (
                <div style={{ display: 'grid', gap: '16px' }}>
                  <div style={{ padding: '16px', backgroundColor: '#2a2d5a', borderRadius: '8px' }}>
                    <p style={{ fontSize: '12px', color: '#a0a8c2', marginBottom: '8px' }}>Mean Absolute Error</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#51CDE9' }}>
                      {mlMetrics.metrics?.mae?.toFixed(2) || '--'}
                    </p>
                    <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                      Lower is better
                    </p>
                  </div>

                  <div style={{ padding: '16px', backgroundColor: '#2a2d5a', borderRadius: '8px' }}>
                    <p style={{ fontSize: '12px', color: '#a0a8c2', marginBottom: '8px' }}>R² Score</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#13CD3C' }}>
                      {mlMetrics.metrics?.r2?.toFixed(3) || '--'}
                    </p>
                    <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                      Model accuracy metric
                    </p>
                  </div>

                  <div style={{ padding: '16px', backgroundColor: '#2a2d5a', borderRadius: '8px' }}>
                    <p style={{ fontSize: '12px', color: '#a0a8c2', marginBottom: '8px' }}>RMSE</p>
                    <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#FF9F40' }}>
                      {mlMetrics.metrics?.rmse?.toFixed(2) || '--'}
                    </p>
                    <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                      Root mean squared error
                    </p>
                  </div>

                  <div style={{ 
                    padding: '12px', 
                    backgroundColor: '#1a1d42', 
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#a0a8c2'
                  }}>
                    <p><b>Model:</b> {mlMetrics.model_type || 'LSTM'}</p>
                    <p style={{ marginTop: '4px' }}>
                      <b>Training Date:</b> {mlMetrics.train_date ? new Date(mlMetrics.train_date).toLocaleDateString() : 'N/A'}
                    </p>
                    <p style={{ marginTop: '4px' }}>
                      <b>Horizon:</b> {mlMetrics.forecast_horizon || 24}h
                    </p>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: '#a0a8c2' }}>
                  <p>Loading ML metrics...</p>
                </div>
              )}
            </div>
          </div>

          {/* Detailed Analytics */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '24px' }}>AQI Distribution</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '12px' }}>
              {['Good', 'Moderate', 'Poor', 'Very Poor', 'Severe', 'Hazardous'].map((category, idx) => {
                const ranges = [[0, 50], [51, 100], [101, 200], [201, 300], [301, 400], [401, 500]]
                const colors = ['#13CD3C', '#51CDE9', '#FF6647', '#FF2E6D', '#9F2E6D', '#7E0023']
                
                const count = timeSeriesData?.data?.filter(d => 
                  d.aqi >= ranges[idx][0] && d.aqi <= ranges[idx][1]
                ).length || 0
                
                const percentage = timeSeriesData?.data?.length 
                  ? Math.round((count / timeSeriesData.data.length) * 100) 
                  : 0

                return (
                  <div key={category} style={{ textAlign: 'center' }}>
                    <div style={{ 
                      width: '100%', 
                      height: '120px', 
                      backgroundColor: '#2a2d5a',
                      borderRadius: '8px',
                      marginBottom: '8px',
                      position: 'relative',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: `${percentage}%`,
                        backgroundColor: colors[idx],
                        transition: 'height 0.3s ease'
                      }} />
                      <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        fontSize: '24px',
                        fontWeight: 'bold',
                        color: '#fff',
                        zIndex: 1
                      }}>
                        {percentage}%
                      </div>
                    </div>
                    <p style={{ fontSize: '12px', color: '#a0a8c2' }}>{category}</p>
                    <p style={{ fontSize: '10px', color: '#666', marginTop: '4px' }}>
                      {ranges[idx][0]}-{ranges[idx][1]}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Pollutant Breakdown */}
          <div className="card">
            <h3 style={{ fontSize: '18px', marginBottom: '24px' }}>Current Pollutant Levels</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {currentAQI?.pollutants && Object.entries(currentAQI.pollutants).map(([key, value]) => (
                <div key={key} style={{ 
                  padding: '16px', 
                  backgroundColor: '#2a2d5a', 
                  borderRadius: '8px' 
                }}>
                  <p style={{ fontSize: '12px', color: '#a0a8c2', marginBottom: '8px' }}>{key}</p>
                  <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                    {typeof value === 'number' ? value.toFixed(1) : value}
                  </p>
                  <p style={{ fontSize: '10px', color: '#666', marginTop: '4px' }}>μg/m³</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
