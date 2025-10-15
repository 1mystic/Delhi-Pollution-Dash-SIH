    'use client'

import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'
import { TimeSeriesData } from '@/lib/api'

interface AQITrendChartProps {
  data?: TimeSeriesData
  isLoading?: boolean
}

export default function AQITrendChart({ data, isLoading }: AQITrendChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!chartRef.current || !isClient || !data) return

    // Wait for DOM to be fully ready
    const timer = setTimeout(() => {
      if (!chartRef.current) return
      
      const chart = echarts.init(chartRef.current)

      // Process data
      const dates = data.data.map(d => new Date(d.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
      const aqiValues = data.data.map(d => d.aqi)

      const option = {
        backgroundColor: 'transparent',
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '15%',
          containLabel: true,
        },
        tooltip: {
          trigger: 'axis',
          backgroundColor: '#1e2139',
          borderColor: '#FF2E6D',
          textStyle: { color: '#fff' },
        },
        xAxis: {
          type: 'category',
          data: dates,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: '#a0a8c2' },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: '#2a2d5a' } },
          axisLabel: { color: '#a0a8c2' },
        },
        series: [
          {
            data: aqiValues,
            type: 'line',
            smooth: true,
            symbol: 'none',
            lineStyle: { color: '#FF2E6D', width: 2 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(255, 46, 109, 0.3)' },
                { offset: 1, color: 'rgba(255, 46, 109, 0.05)' },
              ]),
            },
          },
        ],
      }

      chart.setOption(option)

      const handleResize = () => chart.resize()
      window.addEventListener('resize', handleResize)

      return () => {
        window.removeEventListener('resize', handleResize)
        chart.dispose()
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [isClient, data])

  return (
    <div className="card">
      <div className="chart-header">
        <h3>Overall AQI Trend</h3>
        <select className="chart-filter">
          <option>This Year</option>
          <option>This Month</option>
          <option>This Week</option>
        </select>
      </div>
      
      <div className="chart-metric">
        <span>389</span>
        <span className="metric-badge metric-up">+5.2%</span>
      </div>
      
      <div ref={chartRef} className="chart-wrapper" />
    </div>
  )
}
