'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import { useTimeSeriesData, useSourceContribution } from '@/hooks/useAQI'
import { useMLForecast, useMLMetrics } from '@/hooks/useMLForecast'
import { Download, Calendar, FileText, TrendingUp, Sparkles } from 'lucide-react'

export default function ReportsPage() {
  const [selectedLocationId] = useState(1)
  const [reportType, setReportType] = useState('daily')
  const { data: timeSeriesData } = useTimeSeriesData(selectedLocationId, 30)
  const { data: sourceData } = useSourceContribution(selectedLocationId)
  const { data: forecast } = useMLForecast(selectedLocationId, 24)
  const { data: mlMetrics } = useMLMetrics()

  const generateReport = () => {
    alert('Report generation feature coming soon!')
  }

  const exportForecastCSV = () => {
    if (!forecast?.forecast) {
      alert('No forecast data available')
      return
    }
    
    // Generate CSV
    const headers = ['Hour', 'Timestamp', 'AQI', 'Category']
    const rows = forecast.forecast.map(f => [
      f.hour,
      f.timestamp,
      Math.round(f.aqi),
      f.category
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')
    
    // Download
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `aqi_forecast_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const exportHistoricalCSV = () => {
    if (!timeSeriesData?.data) {
      alert('No historical data available')
      return
    }
    
    const headers = ['Timestamp', 'AQI', 'PM2.5', 'PM10', 'Category']
    const rows = timeSeriesData.data.map((d: any) => [
      d.timestamp,
      d.aqi,
      d.pollutants?.pm25 || '',
      d.pollutants?.pm10 || '',
      d.category
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `aqi_historical_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="dashboard-container">
      <Sidebar activePage="Reports" />
      
      <main className="main-content">
        <Header title="Reports & Exports" />
        
        <div className="content-area">
          {/* Quick Export Actions - NEW */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="card" style={{ cursor: 'pointer' }} onClick={exportForecastCSV}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <Sparkles size={24} color="#51CDE9" />
                <h3 style={{ fontSize: '16px' }}>Export ML Forecast</h3>
              </div>
              <p style={{ fontSize: '13px', color: '#a0a8c2', marginBottom: '12px' }}>
                Download 24-hour AQI forecast predictions as CSV file
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#51CDE9', fontSize: '14px', fontWeight: '500' }}>
                <Download size={16} />
                <span>Click to Download CSV</span>
              </div>
            </div>

            <div className="card" style={{ cursor: 'pointer' }} onClick={exportHistoricalCSV}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <TrendingUp size={24} color="#13CD3C" />
                <h3 style={{ fontSize: '16px' }}>Export Historical Data</h3>
              </div>
              <p style={{ fontSize: '13px', color: '#a0a8c2', marginBottom: '12px' }}>
                Download past 30 days AQI data with pollutant levels
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#13CD3C', fontSize: '14px', fontWeight: '500' }}>
                <Download size={16} />
                <span>Click to Download CSV</span>
              </div>
            </div>
          </div>

          {/* Report Types */}
          <div className="grid grid-cols-4 gap-6 mb-6">
            {[
              { type: 'daily', label: 'Daily Report', icon: Calendar, color: '#51CDE9' },
              { type: 'weekly', label: 'Weekly Report', icon: FileText, color: '#13CD3C' },
              { type: 'monthly', label: 'Monthly Report', icon: TrendingUp, color: '#FF6647' },
              { type: 'custom', label: 'Custom Report', icon: Download, color: '#9F2E6D' },
            ].map(({ type, label, icon: Icon, color }) => (
              <button
                key={type}
                onClick={() => setReportType(type)}
                className="card"
                style={{
                  cursor: 'pointer',
                  border: reportType === type ? `2px solid ${color}` : 'none',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <Icon size={24} color={color} />
                  {reportType === type && (
                    <span style={{ fontSize: '20px' }}>✓</span>
                  )}
                </div>
                <p style={{ fontSize: '14px', color: '#fff', fontWeight: '500' }}>
                  {label}
                </p>
              </button>
            ))}
          </div>

          {/* Report Configuration */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>
              Configure Report
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Report Type
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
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
                  <option value="daily">Daily Report</option>
                  <option value="weekly">Weekly Report</option>
                  <option value="monthly">Monthly Report</option>
                  <option value="custom">Custom Date Range</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Export Format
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
                  <option value="pdf">PDF Document</option>
                  <option value="excel">Excel Spreadsheet</option>
                  <option value="csv">CSV File</option>
                  <option value="json">JSON Data</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Include Sections
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                  {['AQI Trends', 'Source Analysis', 'Forecasts', 'Recommendations'].map(section => (
                    <label key={section} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#a0a8c2', fontSize: '13px' }}>
                      <input type="checkbox" defaultChecked />
                      {section}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#a0a8c2', marginBottom: '8px' }}>
                  Recipients (Email)
                </label>
                <textarea
                  placeholder="Enter email addresses (one per line)"
                  rows={5}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#2a2d5a',
                    border: '1px solid #3a3d6a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>

            <button
              onClick={generateReport}
              style={{
                marginTop: '24px',
                padding: '12px 24px',
                backgroundColor: '#FF2E6D',
                border: 'none',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Download size={18} />
              Generate Report
            </button>
          </div>

          {/* Recent Reports */}
          <div className="card">
            <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>
              Recent Reports
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { name: 'Daily AQI Report - Oct 5, 2025', date: '2025-10-05', size: '2.4 MB', format: 'PDF' },
                { name: 'Weekly Analysis - Week 40', date: '2025-10-01', size: '5.1 MB', format: 'Excel' },
                { name: 'Monthly Summary - September 2025', date: '2025-09-30', size: '8.7 MB', format: 'PDF' },
              ].map((report, idx) => (
                <div
                  key={idx}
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
                    <h4 style={{ color: '#fff', fontSize: '14px', marginBottom: '6px' }}>
                      {report.name}
                    </h4>
                    <p style={{ fontSize: '12px', color: '#a0a8c2' }}>
                      Generated on {report.date} • {report.size} • {report.format}
                    </p>
                  </div>
                  <button
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#3a3d6a',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#fff',
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Download size={16} />
                    Download
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
