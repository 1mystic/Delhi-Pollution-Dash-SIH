'use client'

import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { MLForecast, CurrentAQI } from '@/lib/api'

interface ForecastChartProps {
  forecast: MLForecast
  currentAQI?: CurrentAQI | null
}

export default function ForecastChart({ forecast, currentAQI }: ForecastChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!chartRef.current || !forecast) return

    const chart = echarts.init(chartRef.current)

    // Prepare data
    const times = forecast.forecast.map(p => 
      new Date(p.timestamp).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    )
    const aqiValues = forecast.forecast.map(p => p.aqi)
    
    // Add current AQI as starting point if available
    if (currentAQI) {
      times.unshift('Now')
      aqiValues.unshift(currentAQI.aqi)
    }

    const option: echarts.EChartsOption = {
      title: {
        text: '24-Hour AQI Forecast',
        left: 'center',
        textStyle: {
          fontSize: 18,
          fontWeight: 600,
          color: '#1e293b'
        }
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const data = params[0]
          const index = data.dataIndex
          let category = 'Unknown'
          
          if (index === 0 && currentAQI) {
            category = currentAQI.category
          } else {
            const forecastIndex = currentAQI ? index - 1 : index
            category = forecast.forecast[forecastIndex]?.category || 'Unknown'
          }
          
          return `
            <div style="padding: 8px;">
              <div style="font-weight: 600; margin-bottom: 4px;">${data.name}</div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${data.color};"></span>
                <span>AQI: <strong>${data.value}</strong></span>
              </div>
              <div style="margin-top: 4px; color: #64748b; font-size: 12px;">
                ${category}
              </div>
            </div>
          `
        },
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        textStyle: {
          color: '#1e293b'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: times,
        axisLine: {
          lineStyle: {
            color: '#e2e8f0'
          }
        },
        axisLabel: {
          color: '#64748b',
          rotate: 45,
          fontSize: 11
        }
      },
      yAxis: {
        type: 'value',
        name: 'AQI',
        nameTextStyle: {
          color: '#64748b',
          fontSize: 12
        },
        axisLine: {
          lineStyle: {
            color: '#e2e8f0'
          }
        },
        axisLabel: {
          color: '#64748b'
        },
        splitLine: {
          lineStyle: {
            color: '#f1f5f9',
            type: 'dashed'
          }
        }
      },
      visualMap: {
        show: false,
        pieces: [
          { lte: 50, color: '#10b981' },       // Good
          { gt: 50, lte: 100, color: '#3b82f6' }, // Satisfactory
          { gt: 100, lte: 200, color: '#f59e0b' }, // Moderate
          { gt: 200, lte: 300, color: '#f97316' }, // Poor
          { gt: 300, lte: 400, color: '#ef4444' }, // Very Poor
          { gt: 400, color: '#991b1b' }           // Severe
        ]
      },
      series: [
        {
          name: 'AQI Forecast',
          type: 'line',
          data: aqiValues,
          smooth: true,
          lineStyle: {
            width: 3
          },
          areaStyle: {
            opacity: 0.2
          },
          emphasis: {
            focus: 'series',
            itemStyle: {
              borderWidth: 2,
              borderColor: '#fff',
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)'
            }
          },
          markLine: {
            silent: true,
            lineStyle: {
              color: '#94a3b8',
              type: 'dashed',
              width: 1
            },
            data: [
              { yAxis: 50, label: { formatter: 'Good' } },
              { yAxis: 100, label: { formatter: 'Satisfactory' } },
              { yAxis: 200, label: { formatter: 'Moderate' } },
              { yAxis: 300, label: { formatter: 'Poor' } },
              { yAxis: 400, label: { formatter: 'Very Poor' } }
            ]
          }
        }
      ]
    }

    chart.setOption(option)

    // Handle resize
    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  }, [forecast, currentAQI])

  return (
    <div>
      <div ref={chartRef} style={{ width: '100%', height: '450px' }} />
      
      {/* Legend */}
      <div className="chart-legend">
        <div className="legend-item">
          <span className="legend-dot" style={{ background: '#10b981' }}></span>
          <span>Good (0-50)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot" style={{ background: '#3b82f6' }}></span>
          <span>Satisfactory (51-100)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot" style={{ background: '#f59e0b' }}></span>
          <span>Moderate (101-200)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot" style={{ background: '#f97316' }}></span>
          <span>Poor (201-300)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot" style={{ background: '#ef4444' }}></span>
          <span>Very Poor (301-400)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot" style={{ background: '#991b1b' }}></span>
          <span>Severe (401+)</span>
        </div>
      </div>

      <style jsx>{`
        .chart-legend {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e2e8f0;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: #64748b;
        }

        .legend-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }
      `}</style>
    </div>
  )
}
