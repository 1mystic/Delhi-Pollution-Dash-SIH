'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import SourceSelector from '@/components/dashboard/SourceSelector'
import MapView from '@/components/maps/MapView'
import InfoCards from '@/components/dashboard/InfoCards'
import AQITrendChart from '@/components/charts/AQITrendChart'
import SourceContributionChart from '@/components/charts/SourceContributionChart'
import MonthlyAverageChart from '@/components/charts/MonthlyAverageChart'
import { useCurrentAQI, useTimeSeriesData, useSourceContribution, useMapStations } from '@/hooks/useAQI'

export default function DashboardPage() {
  const [selectedLocationId, setSelectedLocationId] = useState(1)
  
  // Fetch real-time data
  const { data: currentAQI, isLoading: aqiLoading } = useCurrentAQI(28.6139, 77.2090)
  const { data: timeSeriesData, isLoading: seriesLoading } = useTimeSeriesData(selectedLocationId, 30)
  const { data: sourceData, isLoading: sourceLoading } = useSourceContribution(selectedLocationId)
  const { data: stations, isLoading: stationsLoading } = useMapStations()

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Header title="Delhi-NCR Air Quality" />
        
        <SourceSelector 
          selectedLocation={selectedLocationId}
          onLocationChange={setSelectedLocationId}
        />
        
        <div className="dashboard-grid">
          {/* Left Column */}
          <div className="left-column">
            <MapView 
              stations={stations}
              isLoading={stationsLoading}
            />
            <InfoCards 
              currentAQI={currentAQI}
              isLoading={aqiLoading}
            />
          </div>
          
          {/* Right Column */}
          <div className="right-column">
            <AQITrendChart 
              data={timeSeriesData}
              isLoading={seriesLoading}
            />
          </div>
        </div>
        
        {/* Bottom Charts */}
        <div className="bottom-charts">
          <SourceContributionChart 
            data={sourceData}
            isLoading={sourceLoading}
          />
          <MonthlyAverageChart 
            locationId={selectedLocationId}
          />
        </div>
      </main>
    </div>
  )
}
