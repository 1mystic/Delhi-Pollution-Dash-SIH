# Aura-Delhi Infrastructure

Terraform configurations and Kubernetes manifests for cloud infrastructure.

## Components
- GCP Project setup
- GKE Cluster
- Cloud SQL (PostgreSQL + TimescaleDB)
- Cloud Storage
- Networking (VPC, Firewall)

## Prerequisites
- Terraform 1.9+
- gcloud CLI
- kubectl

## Getting Started

### 1. Initialize Terraform
```bash
cd terraform/
terraform init
```

### 2. Configure Variables
Edit `terraform.tfvars`:
```hcl
project_id = "your-gcp-project-id"
region     = "asia-south1"
```

### 3. Deploy Infrastructure
```bash
terraform plan
terraform apply
```

### 4. Deploy Applications to Kubernetes
```bash
# Configure kubectl
gcloud container clusters get-credentials aura-gke-cluster --region asia-south1

# Apply Kubernetes manifests
kubectl apply -f k8s/
```

## Structure
```
infrastructure/
├── terraform/
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── modules/
│       ├── gke/
│       ├── database/
│       └── networking/
└── k8s/
    ├── api-deployment.yaml
    ├── frontend-deployment.yaml
    └── ml-serving.yaml
```
