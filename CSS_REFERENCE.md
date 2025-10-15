# CSS Class Reference Guide

Quick reference for all custom CSS classes used in the Aura-Delhi dashboard.

---

## 🎨 Color Variables

```css
--bg-dark: #141736          /* Main background */
--card-bg: #1F2247          /* Card backgrounds */
--text-primary: #FFFFFF     /* Primary text */
--text-secondary: #a0a8c2   /* Secondary text */
--accent-blue: #51CDE9      /* Vehicular */
--accent-orange: #FF6647    /* Stubble Burning */
--accent-pink: #FF2E6D      /* Other/Alerts */
--accent-purple: #9F2E6D    /* Industrial */
--accent-green: #13CD3C     /* Dust/Success */
```

---

## 📐 Layout Classes

### Main Container
```css
.dashboard-container
  display: flex
  height: 100vh
  overflow: hidden
```

### Sidebar (80px wide)
```css
.sidebar
  width: 80px
  background: var(--card-bg)
  border-right: 1px solid #2a2d5a

.sidebar-logo
  width: 48px
  height: 48px
  background: rgba(81, 205, 233, 0.1)
  border-radius: 12px

.sidebar-nav
  display: flex
  flex-direction: column
  gap: 16px

.nav-item
  width: 48px
  height: 48px
  border-radius: 10px
  color: var(--text-secondary)
  
.nav-item:hover
  background: rgba(255, 255, 255, 0.1)
  
.nav-item.active
  background: var(--accent-orange)
  color: var(--text-primary)
```

### Main Content
```css
.main-content
  flex: 1
  overflow-y: auto
  padding: 30px 40px
```

---

## 🎯 Header Classes

```css
.header
  display: flex
  justify-content: space-between
  align-items: center
  margin-bottom: 30px

.header h1
  font-size: 32px
  font-weight: 700

.header-actions
  display: flex
  gap: 20px

.header-icon
  width: 24px
  height: 24px
  color: var(--text-secondary)
  cursor: pointer
  
.header-avatar
  width: 40px
  height: 40px
  border-radius: 50%
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple))

.notification-badge
  position: absolute
  top: -2px
  right: -2px
  width: 8px
  height: 8px
  background: var(--accent-pink)
  border-radius: 50%
```

---

## 🏷️ Source Selector

```css
.source-selector
  display: grid
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr))
  gap: 20px
  margin-bottom: 30px

.source-card
  background: var(--card-bg)
  padding: 20px
  border-radius: 12px
  text-align: center
  border: 2px solid transparent
  cursor: pointer
  
.source-card:hover,
.source-card.active
  border-color: var(--accent-blue)
  background: #2a2d5a

.source-card svg
  width: 32px
  height: 32px
  margin: 0 auto 10px

.source-card p
  font-size: 14px
  font-weight: 500
  margin-bottom: 4px

.source-card span
  font-size: 12px
  color: var(--text-secondary)
```

---

## 📊 Dashboard Grid

```css
.dashboard-grid
  display: grid
  grid-template-columns: 1.5fr 2.5fr
  gap: 30px
  margin-bottom: 30px

.left-column,
.right-column
  display: flex
  flex-direction: column
  gap: 30px

.bottom-charts
  display: grid
  grid-template-columns: 1fr 1fr
  gap: 30px
```

---

## 🎴 Card Components

```css
.card
  background: var(--card-bg)
  padding: 24px
  border-radius: 12px

.info-cards
  display: grid
  grid-template-columns: 1fr 1fr
  gap: 20px

.info-card
  background: var(--card-bg)
  padding: 20px
  border-radius: 12px

.info-card-title
  color: var(--text-secondary)
  font-size: 14px
  margin-bottom: 8px

.info-card-value
  font-size: 20px
  font-weight: 500
  color: var(--text-primary)
```

---

## 📈 Chart Components

```css
.chart-header
  display: flex
  justify-content: space-between
  align-items: center
  margin-bottom: 16px

.chart-header h3
  font-size: 18px
  font-weight: 500

.chart-filter
  font-size: 14px
  color: var(--text-secondary)
  background: transparent
  border: none
  cursor: pointer
  
.chart-metric
  font-size: 36px
  font-weight: 700
  display: flex
  align-items: center
  gap: 12px

.metric-badge
  font-size: 14px
  font-weight: 500
  padding: 4px 8px
  border-radius: 6px

.metric-up
  color: var(--accent-pink)
  background: rgba(255, 46, 109, 0.1)

.metric-down
  color: var(--accent-green)
  background: rgba(19, 205, 60, 0.1)

.chart-wrapper
  width: 100%
  height: 280px
  margin-top: 16px
```

---

## 🗺️ Map Components

```css
.map-container
  height: 350px
  background: var(--card-bg)
  border-radius: 12px
  display: flex
  align-items: center
  justify-content: center
  position: relative
  overflow: hidden

.map-placeholder
  text-align: center
  color: var(--text-secondary)
```

---

## 📱 Responsive Breakpoints

```css
@media (max-width: 1200px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  
  .bottom-charts {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 20px;
  }
  
  .source-selector {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .info-cards {
    grid-template-columns: 1fr;
  }
}
```

---

## 🎯 Usage Examples

### Creating a Card
```tsx
<div className="card">
  <div className="chart-header">
    <h3>Chart Title</h3>
    <select className="chart-filter">
      <option>This Year</option>
    </select>
  </div>
  <div className="chart-wrapper">
    {/* Chart content */}
  </div>
</div>
```

### Source Card
```tsx
<button className={`source-card ${isActive ? 'active' : ''}`}>
  <Icon style={{ color: '#FF6647' }} />
  <p>Stubble Burning</p>
  <span>Punjab/Haryana</span>
</button>
```

### Info Card
```tsx
<div className="info-card">
  <p className="info-card-title">Primary Pollutant</p>
  <p className="info-card-value">PM2.5</p>
</div>
```

### Metric with Badge
```tsx
<div className="chart-metric">
  <span>389</span>
  <span className="metric-badge metric-up">+5.2%</span>
</div>
```

---

## 🎨 Color Usage Guide

| Component | Primary Color | Usage |
|-----------|--------------|-------|
| Stubble Burning | `#FF6647` (Orange) | Icons, badges |
| Vehicular | `#51CDE9` (Blue) | Icons, active states |
| Industrial | `#9F2E6D` (Purple) | Icons |
| Dust | `#13CD3C` (Green) | Icons, success states |
| Other | `#FF2E6D` (Pink) | Icons, alerts |
| Active Nav | `#FF6647` (Orange) | Sidebar active item |
| Borders | `#51CDE9` (Blue) | Card hover/active |

---

## 📝 Notes

- All colors use CSS variables for easy theming
- Hover states use `rgba(255, 255, 255, 0.1)` for consistency
- Border radius: 12px for cards, 10px for buttons, 50% for circular
- Transitions: `0.2s ease` for smooth interactions
- Font family: 'Google Sans' with system fallbacks
- No external CSS framework dependencies

---

**File Location:** `aura-dashboard/app/globals.css`
