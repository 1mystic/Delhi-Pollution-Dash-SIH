'use client'

import { Flame, Car, Factory, Wind as WindIcon, Layers } from 'lucide-react'
import { useState } from 'react'

interface SourceSelectorProps {
  selectedLocation?: number
  onLocationChange?: (locationId: number) => void
}

const sources = [
  {
    id: 'stubble',
    icon: Flame,
    label: 'Stubble Burning',
    sublabel: 'Punjab/Haryana',
    color: '#FF6647',
  },
  {
    id: 'vehicular',
    icon: Car,
    label: 'Vehicular',
    sublabel: 'Traffic Congestion',
    color: '#51CDE9',
  },
  {
    id: 'industrial',
    icon: Factory,
    label: 'Industrial',
    sublabel: 'Emissions',
    color: '#9F2E6D',
  },
  {
    id: 'dust',
    icon: WindIcon,
    label: 'Dust',
    sublabel: 'Construction/Road',
    color: '#13CD3C',
  },
  {
    id: 'other',
    icon: Layers,
    label: 'Other',
    sublabel: 'Misc. Sources',
    color: '#FF2E6D',
  },
]

export default function SourceSelector({ selectedLocation = 1, onLocationChange }: SourceSelectorProps) {
  const [activeSource, setActiveSource] = useState('stubble')

  return (
    <section className="source-selector">
      {sources.map((source) => {
        const Icon = source.icon
        const isActive = activeSource === source.id
        
        return (
          <button
            key={source.id}
            onClick={() => setActiveSource(source.id)}
            className={`source-card ${isActive ? 'active' : ''}`}
          >
            <Icon style={{ color: source.color }} />
            <p>{source.label}</p>
            <span>{source.sublabel}</span>
          </button>
        )
      })}
    </section>
  )
}
