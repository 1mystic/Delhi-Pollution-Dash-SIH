'use client'

import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import { MLSourceAttribution } from '@/lib/api'

interface SourceAttributionChartProps {
  data: MLSourceAttribution | undefined
  isLoading: boolean
}

export default function SourceAttributionChart({ data, isLoading }: SourceAttributionChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!chartRef.current || !data?.sources) return

    const chart = echarts.init(chartRef.current)

    // Prepare data for pie chart
    const sourceData = [
      { 
        value: data.sources.stubble_burning, 
        name: 'Stubble Burning',
        itemStyle: { color: '#FF6647' }
      },
      { 
        value: data.sources.vehicular, 
        name: 'Vehicular Emissions',
        itemStyle: { color: '#51CDE9' }
      },
      { 
        value: data.sources.industrial, 
        name: 'Industrial Activity',
        itemStyle: { color: '#9F2E6D' }
      },
      { 
        value: data.sources.construction, 
        name: 'Construction Dust',
        itemStyle: { color: '#FF9F40' }
      },
      { 
        value: data.sources.dust, 
        name: 'Road Dust',
        itemStyle: { color: '#A0A8C2' }
      },
    ].filter(item => item.value > 0).sort((a, b) => b.value - a.value)

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: '{b}: <b>{c}%</b><br/>({d}% of total)',
        backgroundColor: '#2a2d5a',
        borderColor: '#3a3d6a',
        borderWidth: 1,
        textStyle: {
          color: '#fff',
          fontSize: 13
        }
      },
      legend: {
        orient: 'vertical',
        right: '5%',
        top: 'center',
        textStyle: {
          color: '#a0a8c2',
          fontSize: 13
        },
        itemGap: 15,
        formatter: (name: string) => {
          const item = sourceData.find(d => d.name === name)
          return `${name}: ${item?.value}%`
        }
      },
      series: [
        {
          name: 'Source Attribution',
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#1a1d42',
            borderWidth: 3
          },
          label: {
            show: true,
            position: 'inside',
            formatter: '{d}%',
            fontSize: 14,
            fontWeight: 'bold',
            color: '#fff'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 16,
              fontWeight: 'bold'
            },
            itemStyle: {
              shadowBlur: 15,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          },
          data: sourceData
        }
      ]
    }

    chart.setOption(option)

    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  }, [data])

  if (isLoading) {
    return (
      <div style={{ 
        height: '400px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: '#a0a8c2' 
      }}>
        <div className="spinner"></div>
        <span style={{ marginLeft: '12px' }}>Loading source attribution...</span>
      </div>
    )
  }

  if (!data) {
    return (
      <div style={{ 
        height: '400px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: '#a0a8c2',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <p>No source attribution data available</p>
        <p style={{ fontSize: '13px', opacity: 0.7 }}>
          Make sure ML service is running on port 8001
        </p>
      </div>
    )
  }

  // Find dominant source
  const dominantSource = data.sources && Object.entries(data.sources)
    .sort((a, b) => b[1] - a[1])[0]

  return (
    <div style={{ position: 'relative' }}>
      {/* Confidence Badge */}
      {data.confidence && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          padding: '6px 12px',
          backgroundColor: data.confidence > 0.8 ? '#13CD3C' : data.confidence > 0.6 ? '#FF9F40' : '#FF6647',
          borderRadius: '6px',
          fontSize: '12px',
          fontWeight: 'bold',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <span>⚡</span>
          <span>Confidence: {Math.round(data.confidence * 100)}%</span>
        </div>
      )}

      {/* Dominant Source Badge */}
      {dominantSource && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          padding: '8px 16px',
          backgroundColor: '#9F2E6D',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: '600',
          zIndex: 10,
          border: '2px solid #FF2E6D',
          boxShadow: '0 4px 12px rgba(159, 46, 109, 0.3)'
        }}>
          <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: '2px' }}>
            Dominant Source
          </div>
          <div style={{ fontSize: '14px' }}>
            {dominantSource[0].split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} ({Math.round(dominantSource[1])}%)
          </div>
        </div>
      )}

      <div ref={chartRef} style={{ height: '400px', width: '100%' }}></div>

      {/* Source Details Table */}
      <div style={{ marginTop: '24px' }}>
        <h4 style={{ fontSize: '14px', marginBottom: '12px', color: '#a0a8c2' }}>
          Detailed Breakdown
        </h4>
        <div style={{ display: 'grid', gap: '8px' }}>
          {data.sources && Object.entries(data.sources)
            .sort((a, b) => b[1] - a[1])
            .map(([source, percentage]) => (
              <div
                key={source}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  backgroundColor: '#2a2d5a',
                  borderRadius: '6px',
                  borderLeft: `4px solid ${
                    source === 'stubble_burning' ? '#FF6647' :
                    source === 'vehicular' ? '#51CDE9' :
                    source === 'industrial' ? '#9F2E6D' :
                    source === 'construction' ? '#FF9F40' : '#A0A8C2'
                  }`
                }}
              >
                <span style={{ fontSize: '14px' }}>
                  {source.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '100px',
                    height: '6px',
                    backgroundColor: '#1a1d42',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${percentage}%`,
                      height: '100%',
                      backgroundColor: source === 'stubble_burning' ? '#FF6647' :
                        source === 'vehicular' ? '#51CDE9' :
                        source === 'industrial' ? '#9F2E6D' :
                        source === 'construction' ? '#FF9F40' : '#A0A8C2',
                      transition: 'width 0.5s ease'
                    }}></div>
                  </div>
                  <span style={{ fontSize: '16px', fontWeight: 'bold', minWidth: '50px', textAlign: 'right' }}>
                    {Math.round(percentage)}%
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>

      <style jsx>{`
        .spinner {
          border: 3px solid #2a2d5a;
          border-top: 3px solid #51CDE9;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
