'use client'

import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'

interface MonthlyAverageChartProps {
  locationId: number
}

export default function MonthlyAverageChart({ locationId }: MonthlyAverageChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!chartRef.current || !isClient) return

    const timer = setTimeout(() => {
      if (!chartRef.current) return
      
      const chart = echarts.init(chartRef.current)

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
          borderColor: '#51CDE9',
          textStyle: { color: '#fff' },
        },
        legend: {
          data: ['PM2.5', 'Guideline'],
          textStyle: { color: '#a0a8c2' },
          top: 0,
        },
        xAxis: {
          type: 'category',
          data: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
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
            name: 'PM2.5',
            data: [180, 150, 110, 90, 70, 60, 80, 120, 190, 250, 300, 280],
            type: 'line',
            smooth: true,
            lineStyle: { color: '#51CDE9', type: 'dashed' },
          },
          {
            name: 'Guideline',
            data: Array(12).fill(60),
            type: 'line',
            lineStyle: { color: '#a0a8c2', width: 1 },
            symbol: 'none',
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
  }, [isClient, locationId])

  return (
    <div className="card">
      <div className="chart-header">
        <h3>Average Monthly PM2.5 Levels</h3>
        <select className="chart-filter">
          <option>2024</option>
          <option>2023</option>
          <option>2022</option>
        </select>
      </div>
      
      <div ref={chartRef} className="chart-wrapper" />
    </div>
  )
}
