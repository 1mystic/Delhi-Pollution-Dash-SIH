# ⚡ Phase 4: Real-Time Features & WebSocket Updates

## Overview
Implement real-time data streaming, push notifications, and live dashboard updates for instant pollution monitoring.

---

## 🎯 Objectives

1. **WebSocket Integration** - Live data streaming to frontend
2. **Push Notifications** - Real-time alerts for critical AQI levels
3. **Background Jobs** - Scheduled data ingestion and processing
4. **Caching Layer** - Redis for fast data access
5. **Monitoring** - Track system health and performance

---

## 🔌 WebSocket Architecture

```
┌─────────────┐         WebSocket         ┌──────────────┐
│   Browser   │◄────────────────────────►│   FastAPI    │
│  (Next.js)  │      Real-time updates    │   Backend    │
└─────────────┘                           └──────────────┘
                                                 ▲
                                                 │
                                          ┌──────┴──────┐
                                          │   Redis     │
                                          │   PubSub    │
                                          └──────┬──────┘
                                                 ▲
                                                 │
                                          ┌──────┴──────┐
                                          │   Celery    │
                                          │  Workers    │
                                          └─────────────┘
```

---

## 🚀 WebSocket Implementation

### Backend: FastAPI WebSocket Endpoint

```python
# aura-api/app/routers/websocket.py
from fastapi import WebSocket, WebSocketDisconnect, APIRouter
from typing import List, Dict
import json
import asyncio
from datetime import datetime

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.subscriptions: Dict[str, List[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
    
    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        # Remove from all subscriptions
        for location_id in list(self.subscriptions.keys()):
            if websocket in self.subscriptions[location_id]:
                self.subscriptions[location_id].remove(websocket)
    
    def subscribe(self, websocket: WebSocket, location_id: str):
        if location_id not in self.subscriptions:
            self.subscriptions[location_id] = []
        self.subscriptions[location_id].append(websocket)
    
    async def broadcast_to_location(self, location_id: str, data: dict):
        """Send update to all clients subscribed to a location"""
        if location_id in self.subscriptions:
            disconnected = []
            for connection in self.subscriptions[location_id]:
                try:
                    await connection.send_json(data)
                except:
                    disconnected.append(connection)
            
            # Clean up disconnected clients
            for conn in disconnected:
                self.disconnect(conn)
    
    async def broadcast_all(self, data: dict):
        """Send update to all connected clients"""
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(data)
            except:
                disconnected.append(connection)
        
        for conn in disconnected:
            self.disconnect(conn)

manager = ConnectionManager()

@router.websocket("/ws/aqi/{location_id}")
async def websocket_aqi_updates(websocket: WebSocket, location_id: int):
    """
    WebSocket endpoint for real-time AQI updates
    
    Usage from frontend:
    const ws = new WebSocket('ws://localhost:8000/ws/aqi/1');
    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        updateDashboard(data);
    };
    """
    await manager.connect(websocket)
    manager.subscribe(websocket, str(location_id))
    
    try:
        # Send initial data
        initial_data = await get_current_aqi(location_id)
        await websocket.send_json({
            "type": "initial",
            "data": initial_data,
            "timestamp": datetime.now().isoformat()
        })
        
        # Keep connection alive
        while True:
            # Receive heartbeat from client
            try:
                message = await asyncio.wait_for(
                    websocket.receive_text(), 
                    timeout=30.0
                )
                
                if message == "ping":
                    await websocket.send_text("pong")
                    
            except asyncio.TimeoutError:
                # Send keepalive
                await websocket.send_json({
                    "type": "keepalive",
                    "timestamp": datetime.now().isoformat()
                })
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@router.websocket("/ws/alerts")
async def websocket_alerts(websocket: WebSocket):
    """
    WebSocket endpoint for real-time alerts
    Broadcasts critical AQI alerts to all connected clients
    """
    await manager.connect(websocket)
    
    try:
        while True:
            # Wait for messages (heartbeat or subscription updates)
            await websocket.receive_text()
            await websocket.send_text("pong")
            
    except WebSocketDisconnect:
        manager.disconnect(websocket)


# Helper function to push updates from background jobs
async def push_aqi_update(location_id: int, aqi_data: dict):
    """Called by background workers when new data arrives"""
    await manager.broadcast_to_location(
        str(location_id),
        {
            "type": "update",
            "data": aqi_data,
            "timestamp": datetime.now().isoformat()
        }
    )

async def push_alert(alert_data: dict):
    """Broadcast alert to all connected clients"""
    await manager.broadcast_all({
        "type": "alert",
        "data": alert_data,
        "timestamp": datetime.now().isoformat()
    })
```

### Frontend: React WebSocket Hook

```typescript
// aura-dashboard/hooks/useWebSocket.ts
import { useEffect, useState, useCallback } from 'react';

interface WebSocketMessage {
  type: 'initial' | 'update' | 'alert' | 'keepalive';
  data: any;
  timestamp: string;
}

export function useAQIWebSocket(locationId: number) {
  const [data, setData] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/aqi/${locationId}`);
    let heartbeatInterval: NodeJS.Timeout;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      setError(null);

      // Send heartbeat every 20 seconds
      heartbeatInterval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send('ping');
        }
      }, 20000);
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        
        if (message.type === 'initial' || message.type === 'update') {
          setData(message.data);
        } else if (message.type === 'alert') {
          // Show notification
          showNotification(message.data);
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setError('WebSocket connection error');
      setIsConnected(false);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      clearInterval(heartbeatInterval);
    };

    // Cleanup on unmount
    return () => {
      clearInterval(heartbeatInterval);
      ws.close();
    };
  }, [locationId]);

  return { data, isConnected, error };
}
```

---

## 🔔 Push Notifications

### Browser Push Notifications

```typescript
// aura-dashboard/lib/notifications.ts
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

export function showNotification(title: string, options?: NotificationOptions) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/logo.png',
      badge: '/badge.png',
      ...options
    });
  }
}

export function showAQIAlert(aqi: number, category: string, location: string) {
  const severity = aqi > 300 ? 'SEVERE' : aqi > 200 ? 'CRITICAL' : 'WARNING';
  
  showNotification(`${severity} Air Quality Alert`, {
    body: `AQI in ${location} is ${aqi} (${category}).\nAvoid outdoor activities.`,
    icon: '/icons/alert.png',
    tag: 'aqi-alert',
    requireInteraction: aqi > 300, // Require user interaction for severe
    vibrate: [200, 100, 200],
    actions: [
      { action: 'view', title: 'View Details' },
      { action: 'dismiss', title: 'Dismiss' }
    ]
  });
}
```

### Email Notifications (SendGrid)

```python
# aura-api/app/notifications/email.py
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
import os

class EmailNotifier:
    def __init__(self):
        self.sg = SendGridAPIClient(os.getenv('SENDGRID_API_KEY'))
        self.from_email = 'alerts@aura-delhi.com'
    
    async def send_aqi_alert(self, to_email: str, location: str, aqi: int, category: str):
        message = Mail(
            from_email=self.from_email,
            to_emails=to_email,
            subject=f'🚨 AQI Alert: {category} in {location}',
            html_content=f"""
            <html>
              <body style="font-family: Arial, sans-serif;">
                <h2 style="color: #ff0000;">Air Quality Alert</h2>
                <p><strong>Location:</strong> {location}</p>
                <p><strong>Current AQI:</strong> <span style="font-size: 24px; color: #ff0000;">{aqi}</span></p>
                <p><strong>Category:</strong> {category}</p>
                <h3>Recommendations:</h3>
                <ul>
                  <li>Avoid outdoor activities</li>
                  <li>Keep windows closed</li>
                  <li>Use air purifier if available</li>
                  <li>Wear N95 mask if going outside</li>
                </ul>
                <p><a href="https://aura-delhi.com/dashboard">View Dashboard</a></p>
              </body>
            </html>
            """
        )
        
        try:
            response = self.sg.send(message)
            return response.status_code == 202
        except Exception as e:
            print(f"Error sending email: {e}")
            return False
```

### SMS Notifications (Twilio)

```python
# aura-api/app/notifications/sms.py
from twilio.rest import Client
import os

class SMSNotifier:
    def __init__(self):
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        self.client = Client(account_sid, auth_token)
        self.from_number = os.getenv('TWILIO_PHONE_NUMBER')
    
    async def send_aqi_alert(self, to_number: str, location: str, aqi: int):
        message_body = f"""
🚨 AURA ALERT 🚨
{location} AQI: {aqi}
Category: {'SEVERE' if aqi > 300 else 'CRITICAL'}
Avoid outdoor activities!
Check: aura-delhi.com
        """.strip()
        
        try:
            message = self.client.messages.create(
                body=message_body,
                from_=self.from_number,
                to=to_number
            )
            return message.sid
        except Exception as e:
            print(f"Error sending SMS: {e}")
            return None
```

---

## ⚙️ Background Jobs with Celery

### Setup Celery Worker

```python
# aura-api/app/celery_app.py
from celery import Celery
from celery.schedules import crontab
import os

celery_app = Celery(
    'aura',
    broker=os.getenv('REDIS_URL', 'redis://localhost:6379/0'),
    backend=os.getenv('REDIS_URL', 'redis://localhost:6379/0')
)

celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='Asia/Kolkata',
    enable_utc=True,
)

# Scheduled tasks
celery_app.conf.beat_schedule = {
    'ingest-cpcb-data': {
        'task': 'app.tasks.ingest_cpcb_data',
        'schedule': crontab(minute='*/15'),  # Every 15 minutes
    },
    'ingest-fire-data': {
        'task': 'app.tasks.ingest_fire_data',
        'schedule': crontab(hour='*/6'),  # Every 6 hours
    },
    'update-forecasts': {
        'task': 'app.tasks.update_forecasts',
        'schedule': crontab(hour='*/6'),  # Every 6 hours
    },
    'check-alerts': {
        'task': 'app.tasks.check_aqi_alerts',
        'schedule': crontab(minute='*/5'),  # Every 5 minutes
    },
}
```

### Background Tasks

```python
# aura-api/app/tasks.py
from app.celery_app import celery_app
import httpx
import asyncio

@celery_app.task
def ingest_cpcb_data():
    """Fetch and store CPCB data every 15 minutes"""
    from aura_etl.flows.cpcb_realtime import CPCBDataIngestion
    
    ingestion = CPCBDataIngestion()
    asyncio.run(ingestion.process_and_store())
    return {"status": "success", "task": "cpcb_ingestion"}

@celery_app.task
def ingest_fire_data():
    """Fetch and store fire detection data every 6 hours"""
    from aura_etl.flows.nasa_fires import NASAFiresIngestion
    
    ingestion = NASAFiresIngestion()
    asyncio.run(ingestion.process_and_store())
    return {"status": "success", "task": "fire_ingestion"}

@celery_app.task
def update_forecasts():
    """Update ML forecasts every 6 hours"""
    # Call ML service to regenerate forecasts
    async def _update():
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "http://localhost:8001/update-all-forecasts"
            )
            return response.json()
    
    result = asyncio.run(_update())
    return {"status": "success", "task": "forecast_update", "result": result}

@celery_app.task
def check_aqi_alerts():
    """Check for critical AQI levels and send alerts"""
    from app.database import get_db
    from app.notifications.email import EmailNotifier
    from app.routers.websocket import push_alert
    
    db = next(get_db())
    
    # Query for locations with AQI > 300
    critical_locations = db.execute("""
        SELECT l.name, a.aqi, a.category
        FROM aqi_readings a
        JOIN locations l ON a.location_id = l.id
        WHERE a.timestamp > NOW() - INTERVAL '15 minutes'
          AND a.aqi > 300
        ORDER BY a.timestamp DESC
    """).fetchall()
    
    if critical_locations:
        # Send notifications
        notifier = EmailNotifier()
        for location in critical_locations:
            # Push to WebSocket
            asyncio.run(push_alert({
                "location": location[0],
                "aqi": location[1],
                "category": location[2]
            }))
            
            # Send email to subscribed users
            # (fetch subscribers from database)
    
    return {"status": "success", "alerts_sent": len(critical_locations)}
```

### Start Celery Worker

```bash
# Terminal 1: Start Celery worker
celery -A app.celery_app worker --loglevel=info

# Terminal 2: Start Celery beat (scheduler)
celery -A app.celery_app beat --loglevel=info

# Terminal 3: Monitor with Flower
celery -A app.celery_app flower --port=5555
# Visit http://localhost:5555
```

---

## 💾 Redis Caching Layer

```python
# aura-api/app/cache.py
import redis
import json
from typing import Optional, Any
from functools import wraps
import hashlib

class RedisCache:
    def __init__(self, redis_url: str = "redis://localhost:6379/0"):
        self.redis = redis.from_url(redis_url, decode_responses=True)
    
    def get(self, key: str) -> Optional[Any]:
        """Get value from cache"""
        value = self.redis.get(key)
        if value:
            return json.loads(value)
        return None
    
    def set(self, key: str, value: Any, ttl: int = 300):
        """Set value in cache with TTL (seconds)"""
        self.redis.setex(key, ttl, json.dumps(value))
    
    def delete(self, key: str):
        """Delete key from cache"""
        self.redis.delete(key)
    
    def cache_endpoint(self, ttl: int = 300):
        """Decorator to cache endpoint responses"""
        def decorator(func):
            @wraps(func)
            async def wrapper(*args, **kwargs):
                # Generate cache key from function name and args
                cache_key = f"{func.__name__}:{hashlib.md5(str(kwargs).encode()).hexdigest()}"
                
                # Check cache
                cached = self.get(cache_key)
                if cached:
                    return cached
                
                # Call function
                result = await func(*args, **kwargs)
                
                # Store in cache
                self.set(cache_key, result, ttl)
                
                return result
            return wrapper
        return decorator

# Usage in routers
cache = RedisCache()

@router.get("/aqi/now")
@cache.cache_endpoint(ttl=60)  # Cache for 60 seconds
async def get_current_aqi(lat: float, lon: float):
    # This will be cached
    ...
```

---

## 📊 Monitoring with Prometheus & Grafana

### Prometheus Metrics

Already integrated via `prometheus_fastapi_instrumentator` in `main.py`.

Access metrics at: `http://localhost:8000/metrics`

### Custom Metrics

```python
# aura-api/app/metrics.py
from prometheus_client import Counter, Histogram, Gauge

# Request metrics
aqi_requests = Counter('aqi_requests_total', 'Total AQI API requests', ['endpoint'])
aqi_errors = Counter('aqi_errors_total', 'Total AQI API errors', ['endpoint', 'error_type'])

# Data freshness
data_age = Gauge('aqi_data_age_seconds', 'Age of latest AQI data', ['location_id'])
fire_data_age = Gauge('fire_data_age_seconds', 'Age of latest fire data')

# Performance
forecast_duration = Histogram('forecast_generation_seconds', 'Time to generate forecast')
websocket_connections = Gauge('websocket_connections_active', 'Active WebSocket connections')

# Usage
aqi_requests.labels(endpoint='get_current_aqi').inc()
data_age.labels(location_id='1').set(120)  # 120 seconds old
```

---

## 🚀 Implementation Checklist

### Week 1: WebSocket Setup
- [ ] Implement WebSocket endpoints
- [ ] Create ConnectionManager
- [ ] Build React hooks for WebSocket
- [ ] Test real-time updates

### Week 2: Push Notifications
- [ ] Set up browser notifications
- [ ] Integrate SendGrid for email
- [ ] Integrate Twilio for SMS
- [ ] Create notification preferences UI

### Week 3: Background Jobs
- [ ] Set up Celery + Redis
- [ ] Create scheduled tasks
- [ ] Implement data ingestion jobs
- [ ] Set up Flower monitoring

### Week 4: Caching & Performance
- [ ] Implement Redis caching
- [ ] Add cache decorators to endpoints
- [ ] Optimize database queries
- [ ] Load testing

### Week 5: Monitoring
- [ ] Set up Prometheus metrics
- [ ] Configure Grafana dashboards
- [ ] Set up alerts
- [ ] Document monitoring setup

---

## 📦 Required Dependencies

```bash
# Backend
pip install celery redis prometheus-client sendgrid twilio websockets

# Frontend
npm install @heroicons/react date-fns
```

---

## 🎯 Success Metrics

| Metric | Target | Current |
|--------|--------|---------|
| WebSocket Latency | < 50ms | TBD |
| Notification Delivery | > 99% | TBD |
| Cache Hit Rate | > 80% | TBD |
| Background Job Success | > 99.5% | TBD |
| Alert Response Time | < 2min | TBD |

---

**Next: Integration & Testing** 🚀
