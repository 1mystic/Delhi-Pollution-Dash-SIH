'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import { Bell, User, Key, Database, Globe, Moon, Sparkles } from 'lucide-react'

export default function SettingsPage() {
  const [defaultLocation, setDefaultLocation] = useState('1')
  const [aqiThreshold, setAqiThreshold] = useState('200')
  const [forecastHours, setForecastHours] = useState('24')
  return (
    <div className="dashboard-container">
      <Sidebar activePage="Settings" />
      
      <main className="main-content">
        <Header title="Settings" />
        
        <div className="content-area">
          {/* Profile Settings */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <User size={20} color="#51CDE9" />
              <h3 style={{ fontSize: '18px' }}>Profile Settings</h3>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  defaultValue="Admin User"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Email
                </label>
                <input
                  type="email"
                  defaultValue="admin@aura-delhi.gov.in"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Role
                </label>
                <input
                  type="text"
                  defaultValue="Administrator"
                  disabled
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#666',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Department
                </label>
                <select
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                >
                  <option>Environment Department</option>
                  <option>Delhi Pollution Control Committee</option>
                  <option>CPCB</option>
                </select>
              </div>
            </div>
          </div>

          {/* ML Forecast Settings - NEW */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <Sparkles size={20} color="#9F2E6D" />
              <h3 style={{ fontSize: '18px' }}>ML Forecast Preferences</h3>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Default Forecast Location
                </label>
                <select
                  value={defaultLocation}
                  onChange={(e) => setDefaultLocation(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                >
                  <option value="1">Anand Vihar</option>
                  <option value="2">RK Puram</option>
                  <option value="3">Dwarka</option>
                  <option value="4">Rohini</option>
                  <option value="5">ITO</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Default Forecast Duration
                </label>
                <select
                  value={forecastHours}
                  onChange={(e) => setForecastHours(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                >
                  <option value="6">6 Hours</option>
                  <option value="12">12 Hours</option>
                  <option value="24">24 Hours</option>
                  <option value="48">48 Hours</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Alert Threshold (AQI)
                </label>
                <input
                  type="number"
                  value={aqiThreshold}
                  onChange={(e) => setAqiThreshold(e.target.value)}
                  min="50"
                  max="500"
                  step="10"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                />
                <p style={{ fontSize: '11px', color: '#666', marginTop: '6px' }}>
                  Get alerts when AQI exceeds this value
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Auto-Refresh Interval
                </label>
                <select
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                >
                  <option value="60">1 Minute</option>
                  <option value="300" selected>5 Minutes</option>
                  <option value="600">10 Minutes</option>
                  <option value="0">Disabled</option>
                </select>
              </div>
            </div>

            {/* Toggle options */}
            <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Show Confidence Scores', desc: 'Display ML model confidence in predictions' },
                { label: 'Enable Predictive Alerts', desc: 'AI-powered alerts for forecasted AQI spikes' },
                { label: 'Auto-update Forecasts', desc: 'Automatically refresh forecasts every hour' },
              ].map(({ label, desc }) => (
                <div
                  key={label}
                  style={{
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    borderRadius: '6px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <p style={{ color: '#fff', fontSize: '13px', marginBottom: '2px' }}>{label}</p>
                    <p style={{ color: '#a0a8c2', fontSize: '11px' }}>{desc}</p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '22px' }}>
                    <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: '#13CD3C',
                      borderRadius: '22px',
                      transition: '0.4s'
                    }}></span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Notification Settings */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <Bell size={20} color="#FF6647" />
              <h3 style={{ fontSize: '18px' }}>Notification Preferences</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { label: 'Email Alerts', desc: 'Receive critical AQI alerts via email' },
                { label: 'SMS Notifications', desc: 'Get SMS for severe air quality events' },
                { label: 'Daily Summary', desc: 'Daily AQI summary report at 9 AM' },
                { label: 'Weekly Reports', desc: 'Weekly analysis every Monday' },
                { label: 'Forecast Updates', desc: 'AI forecast updates when available' },
              ].map(({ label, desc }) => (
                <div
                  key={label}
                  style={{
                    padding: '16px',
                    backgroundColor: '#2a2d5a',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <p style={{ color: '#fff', fontSize: '14px', marginBottom: '4px' }}>{label}</p>
                    <p style={{ color: '#a0a8c2', fontSize: '12px' }}>{desc}</p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                    <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: '#13CD3C',
                      borderRadius: '24px',
                      transition: '0.4s'
                    }}></span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* API Settings */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <Key size={20} color="#9F2E6D" />
              <h3 style={{ fontSize: '18px' }}>API Configuration</h3>
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                API Endpoint
              </label>
              <input
                type="text"
                defaultValue="http://localhost:8000/api/v1"
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#2a2d5a',
                  border: '1px solid #3a3d6a',
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '14px',
                  fontFamily: 'monospace'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                API Key
              </label>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  type="password"
                  defaultValue="sk_test_51xxxxxxxxxxxxxxxx"
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px',
                    fontFamily: 'monospace'
                  }}
                />
                <button
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#3a3d6a',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  Regenerate
                </button>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <Moon size={20} color="#51CDE9" />
              <h3 style={{ fontSize: '18px' }}>Appearance</h3>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {['Dark', 'Light', 'Auto'].map(theme => (
                <button
                  key={theme}
                  style={{
                    padding: '16px',
                    backgroundColor: theme === 'Dark' ? '#FF2E6D' : '#2a2d5a',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <button
            style={{
              marginTop: '24px',
              padding: '14px 32px',
              backgroundColor: '#13CD3C',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            Save All Changes
          </button>
        </div>
      </main>
    </div>
  )
}
