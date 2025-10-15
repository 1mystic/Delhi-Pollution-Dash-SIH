'use client'

import { Search, Bell } from 'lucide-react'

interface HeaderProps {
  title: string
  subtitle?: string
}

export default function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="header-subtitle">{subtitle}</p>}
      </div>
      
      <div className="header-actions">
        <Search className="header-icon" />
        
        <div style={{ position: 'relative' }}>
          <Bell className="header-icon" />
          <span className="notification-badge" />
        </div>
        
        <div className="header-avatar">
          PM
        </div>
      </div>
    </header>
  )
}
