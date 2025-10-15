'use client'

import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'
import { SourceContribution } from '@/lib/api'

interface SourceContributionChartProps {
  data?: SourceContribution
  isLoading?: boolean
}

export default function SourceContributionChart({ data, isLoading }: SourceContributionChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!chartRef.current || !isClient || !data) return

    const timer = setTimeout(() => {
      if (!chartRef.current) return
      
      const chart = echarts.init(chartRef.current)

      const option = {
        backgroundColor: 'transparent',
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '10%',
          containLabel: true,
        },
        tooltip: {
          trigger: 'axis',
          backgroundColor: '#1e2139',
          borderColor: '#FF2E6D',
          textStyle: { color: '#fff' },
          formatter: '{b}: {c}%',
        },
        xAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: '#2a2d5a' } },
          axisLabel: { color: '#a0a8c2', formatter: '{value}%' },
        },
        yAxis: {
          type: 'category',
          data: ['Other', 'Dust', 'Industrial', 'Vehicular', 'Stubble'],
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: '#a0a8c2' },
        },
        series: [
          {
            data: [
              { value: data.sources.other, itemStyle: { color: '#FF2E6D' } },
              { value: data.sources.dust, itemStyle: { color: '#13CD3C' } },
              { value: data.sources.industrial, itemStyle: { color: '#9F2E6D' } },
              { value: data.sources.vehicular, itemStyle: { color: '#51CDE9' } },
              { value: data.sources.stubble_burning, itemStyle: { color: '#FF6647' } },
            ],
            type: 'bar',
            barWidth: '60%',
            itemStyle: { borderRadius: [0, 4, 4, 0] },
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
        <h3>Source Contribution</h3>
        <select className="chart-filter">
          <option>This Month</option>
          <option>This Week</option>
          <option>Today</option>
        </select>
      </div>
      
      <div ref={chartRef} className="chart-wrapper" />
    </div>
  )
}
