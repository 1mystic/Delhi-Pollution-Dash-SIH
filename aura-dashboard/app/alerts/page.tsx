'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import { useAlerts, useCurrentAQI } from '@/hooks/useAQI'
import { useMLForecast } from '@/hooks/useMLForecast'
import PredictiveAlerts from '@/components/alerts/PredictiveAlerts'
import { AlertTriangle, AlertCircle, Info, X, Bell, Sparkles } from 'lucide-react'

export default function AlertsPage() {
  const { data: alerts, isLoading } = useAlerts()
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all')
  const [selectedLocationId] = useState(1)
  const { data: currentAQI } = useCurrentAQI(28.6139, 77.2090)
  const { data: forecast } = useMLForecast(selectedLocationId, 24)

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle size={20} color="#FF2E6D" />
      case 'warning': return <AlertCircle size={20} color="#FF6647" />
      case 'info': return <Info size={20} color="#51CDE9" />
      default: return <Bell size={20} color="#a0a8c2" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#FF2E6D'
      case 'warning': return '#FF6647'
      case 'info': return '#51CDE9'
      default: return '#a0a8c2'
    }
  }

  const filteredAlerts = alerts?.filter((alert: any) => 
    selectedSeverity === 'all' || alert.severity === selectedSeverity
  ) || []

  const activeAlerts = alerts?.filter((a: any) => a.is_active)?.length || 0
  const criticalAlerts = alerts?.filter((a: any) => a.severity === 'critical' && a.is_active)?.length || 0

  return (
    <div className="dashboard-container">
      <Sidebar activePage="Alerts" />
      
      <main className="main-content">
        <Header title="Air Quality Alerts" />
        
        <div className="content-area">
          {/* Alert Stats */}
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Active Alerts</h3>
                <Bell size={20} color="#51CDE9" />
              </div>
              <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#fff' }}>
                {activeAlerts}
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Critical</h3>
                <AlertTriangle size={20} color="#FF2E6D" />
              </div>
              <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#FF2E6D' }}>
                {criticalAlerts}
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', color: '#a0a8c2' }}>Total</h3>
                <Info size={20} color="#a0a8c2" />
              </div>
              <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#fff' }}>
                {alerts?.length || 0}
              </p>
            </div>
          </div>

          {/* Filter Buttons */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
            {['all', 'critical', 'warning', 'info'].map(severity => (
              <button
                key={severity}
                onClick={() => setSelectedSeverity(severity)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: selectedSeverity === severity ? '#FF2E6D' : '#2a2d5a',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '14px',
                  textTransform: 'capitalize',
                  transition: 'background-color 0.2s'
                }}
              >
                {severity}
              </button>
            ))}
          </div>

          {/* ML Predictive Alerts - NEW */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <Sparkles size={20} color="#FF2E6D" />
              <h3 style={{ fontSize: '18px' }}>AI-Powered Predictive Alerts</h3>
              <span style={{
                marginLeft: 'auto',
                padding: '4px 10px',
                backgroundColor: '#9F2E6D',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 'bold'
              }}>
                BETA
              </span>
            </div>
            <PredictiveAlerts forecast={forecast} currentAQI={currentAQI?.aqi} />
          </div>

          {/* Alerts List */}
          <div className="card">
            <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>
              Alert History
            </h3>

            {isLoading ? (
              <p style={{ color: '#a0a8c2', textAlign: 'center', padding: '40px' }}>
                Loading alerts...
              </p>
            ) : filteredAlerts.length === 0 ? (
              <p style={{ color: '#a0a8c2', textAlign: 'center', padding: '40px' }}>
                No alerts found
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {filteredAlerts.map((alert: any, index: number) => (
                  <div
                    key={index}
                    style={{
                      padding: '16px',
                      backgroundColor: '#2a2d5a',
                      borderRadius: '8px',
                      borderLeft: `4px solid ${getSeverityColor(alert.severity)}`,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px'
                    }}
                  >
                    <div style={{ marginTop: '2px' }}>
                      {getSeverityIcon(alert.severity)}
                    </div>
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          textTransform: 'uppercase',
                          backgroundColor: getSeverityColor(alert.severity) + '22',
                          color: getSeverityColor(alert.severity)
                        }}>
                          {alert.severity}
                        </span>
                        {alert.is_active && (
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            backgroundColor: '#13CD3C22',
                            color: '#13CD3C'
                          }}>
                            ACTIVE
                          </span>
                        )}
                        <span style={{ fontSize: '12px', color: '#666', marginLeft: 'auto' }}>
                          {new Date(alert.timestamp).toLocaleString()}
                        </span>
                      </div>
                      
                      <p style={{ color: '#fff', fontSize: '14px', lineHeight: '1.6' }}>
                        {alert.message}
                      </p>
                      
                      {alert.location_id && (
                        <p style={{ fontSize: '12px', color: '#a0a8c2', marginTop: '8px' }}>
                          Location ID: {alert.location_id}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Health Recommendations */}
          <div className="card" style={{ marginTop: '24px' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>
              Health Recommendations
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div style={{ padding: '16px', backgroundColor: '#2a2d5a', borderRadius: '8px' }}>
                <h4 style={{ color: '#FF2E6D', fontSize: '14px', marginBottom: '12px' }}>
                  🚫 Avoid
                </h4>
                <ul style={{ color: '#a0a8c2', fontSize: '13px', lineHeight: '1.8', paddingLeft: '20px' }}>
                  <li>Outdoor exercise and strenuous activities</li>
                  <li>Prolonged outdoor exposure</li>
                  <li>Opening windows during peak hours</li>
                </ul>
              </div>

              <div style={{ padding: '16px', backgroundColor: '#2a2d5a', borderRadius: '8px' }}>
                <h4 style={{ color: '#13CD3C', fontSize: '14px', marginBottom: '12px' }}>
                  ✅ Recommended
                </h4>
                <ul style={{ color: '#a0a8c2', fontSize: '13px', lineHeight: '1.8', paddingLeft: '20px' }}>
                  <li>Wear N95 masks when outdoors</li>
                  <li>Use air purifiers indoors</li>
                  <li>Stay hydrated and eat healthy</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
