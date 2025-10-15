# Aura-Delhi: AI Air Quality Intelligence Platform

## Vision
A definitive, data-driven platform for monitoring, forecasting, and managing air pollution in the Delhi-NCR region.

## Core Components
1. **Policy Dashboard (Web)** - Real-time analytics and AI-driven recommendations for policymakers
2. **Citizen App (Mobile)** - Hyperlocal AQI, personalized health alerts, and safe-route planning
3. **AI/ML Engine** - Source identification and forecasting
4. **Data Ingestion Pipeline** - Scalable system to process diverse data sources

## Technology Stack (October 2025)
- **Frontend (Dashboard)**: Next.js 16, TypeScript, Tailwind CSS
- **Frontend (Mobile)**: Flutter 4.0
- **Backend**: Python 3.13, FastAPI
- **AI/ML**: PyTorch 2.5, Scikit-learn, GeoPandas, KServe
- **Data Ingestion**: Prefect 3.0
- **Database**: TimescaleDB (PostgreSQL 17), PostGIS
- **Cloud**: Google Cloud Platform (GKE, Vertex AI)
- **DevOps**: Docker, Kubernetes, GitHub Actions, Terraform

## Project Structure
```
aura-delhi/
├── aura-dashboard/          # Next.js Policy Dashboard
├── aura-mobile-app/         # Flutter Citizen App
├── aura-api/                # FastAPI Backend Services
├── aura-etl/                # Prefect Data Ingestion Pipeline
├── aura-ml-models/          # AI/ML Models & Training
├── infrastructure/          # Terraform & K8s configs
└── docs/                    # Documentation
```

## Getting Started

### Prerequisites
- Node.js 20+
- Python 3.13
- Flutter 4.0
- Docker & Kubernetes
- GCP Account
- Terraform

### Quick Start
See individual component README files in their respective directories.

## Development Methodology
- **Framework**: Agile (Scrum)
- **Sprint Duration**: 2 weeks
- **Tools**: Jira, Confluence, GitHub

## License
Proprietary - Internal Government Use

## Contact
For questions or contributions, contact the development team.
