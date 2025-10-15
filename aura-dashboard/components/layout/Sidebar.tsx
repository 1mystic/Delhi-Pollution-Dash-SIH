'use client'

import { 
  Home, 
  BarChart3, 
  Bell, 
  Map, 
  Users, 
  FileText, 
  Settings, 
  LogOut,
  Wind,
  TrendingUp
} from 'lucide-react'
import { useRouter, usePathname } from 'next/navigation'

interface SidebarProps {
  activePage?: string
}

const navItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: TrendingUp, label: 'Forecast', path: '/forecast' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: Bell, label: 'Alerts', path: '/alerts' },
  { icon: Map, label: 'Map', path: '/map' },
  { icon: FileText, label: 'Reports', path: '/reports' },
  { icon: Settings, label: 'Settings', path: '/settings' },
]

export default function Sidebar({ activePage }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleNavigation = (path: string) => {
    router.push(path)
  }

  const isActive = (path: string, label: string) => {
    if (activePage) return activePage === label
    return pathname === path
  }

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-logo">
          <Wind size={24} />
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNavigation(item.path)}
              className={`nav-item ${isActive(item.path, item.label) ? 'active' : ''}`}
              aria-label={item.label}
              title={item.label}
            >
              <item.icon size={24} />
            </button>
          ))}
        </nav>
      </div>
      
      <button className="nav-item" aria-label="Logout" title="Logout">
        <LogOut size={24} />
      </button>
    </aside>
  )
}
