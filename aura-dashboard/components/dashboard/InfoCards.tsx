'use client'

import { CurrentAQI } from '@/lib/api'

interface InfoCardsProps {
  currentAQI?: CurrentAQI
  isLoading?: boolean
}

export default function InfoCards({ currentAQI, isLoading }: InfoCardsProps) {
  if (isLoading) {
    return (
      <div className="info-cards">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="info-card">
            <p className="info-card-title">Loading...</p>
            <p className="info-card-value">--</p>
          </div>
        ))}
      </div>
    )
  }

  const cards = [
    { title: 'Primary Pollutant', value: currentAQI?.primary_pollutant || 'PM2.5' },
    { 
      title: 'Wind Direction', 
      value: currentAQI?.weather?.wind_direction 
        ? `${currentAQI.weather.wind_direction} (${currentAQI.weather.wind_speed.toFixed(1)} m/s)` 
        : 'N/A' 
    },
    { title: 'Temperature', value: currentAQI?.weather?.temperature ? `${currentAQI.weather.temperature.toFixed(1)}°C` : 'N/A' },
    { title: 'Humidity', value: currentAQI?.weather?.humidity ? `${currentAQI.weather.humidity.toFixed(0)}%` : 'N/A' },
  ]

  return (
    <div className="info-cards">
      {cards.map((card, index) => (
        <div key={index} className="info-card">
          <p className="info-card-title">{card.title}</p>
          <p className="info-card-value">{card.value}</p>
        </div>
      ))}
    </div>
  )
}
