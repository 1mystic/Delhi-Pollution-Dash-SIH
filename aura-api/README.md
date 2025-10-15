# Aura API - FastAPI Backend Services

Backend microservices for the Aura-Delhi platform.

## Services
- **auth-service**: User authentication and authorization
- **data-service**: Data aggregation and retrieval
- **alert-service**: AQI monitoring and push notifications
- **ai-gateway-service**: ML model endpoint proxy

## Tech Stack
- Python 3.13
- FastAPI
- PostgreSQL/TimescaleDB
- Redis (caching)
- WebSockets

## Getting Started

### Prerequisites
- Python 3.13+
- PostgreSQL 17 with TimescaleDB and PostGIS
- Redis

### Setup
```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Start development server
uvicorn app.main:app --reload
```

### Environment Variables
Create a `.env` file:
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/aura_db
REDIS_URL=redis://localhost:6379
ML_MODEL_ENDPOINT=http://localhost:8001
SECRET_KEY=your_secret_key_here
```

## API Documentation
Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure
```
aura-api/
├── app/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration
│   ├── models/              # Database models
│   ├── schemas/             # Pydantic schemas
│   ├── routers/             # API routes
│   ├── services/            # Business logic
│   └── utils/               # Utilities
├── alembic/                 # Database migrations
├── tests/                   # Test suite
└── requirements.txt
```
