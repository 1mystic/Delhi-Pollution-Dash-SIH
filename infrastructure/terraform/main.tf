terraform {
  required_version = ">= 1.9"
  
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
  }
  
  backend "gcs" {
    bucket = "aura-delhi-terraform-state"
    prefix = "terraform/state"
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# GKE Cluster
resource "google_container_cluster" "primary" {
  name     = "aura-gke-cluster"
  location = var.region
  
  # We can't create a cluster with no node pool defined, but we want to only use
  # separately managed node pools. So we create the smallest possible default
  # node pool and immediately delete it.
  remove_default_node_pool = true
  initial_node_count       = 1
  
  network    = google_compute_network.vpc.name
  subnetwork = google_compute_subnetwork.subnet.name
}

resource "google_container_node_pool" "primary_nodes" {
  name       = "aura-node-pool"
  location   = var.region
  cluster    = google_container_cluster.primary.name
  node_count = var.gke_num_nodes
  
  node_config {
    machine_type = "n2-standard-4"
    
    oauth_scopes = [
      "https://www.googleapis.com/auth/cloud-platform"
    ]
    
    labels = {
      env = var.environment
    }
    
    tags = ["gke-node", "aura-delhi"]
  }
}

# VPC
resource "google_compute_network" "vpc" {
  name                    = "aura-vpc"
  auto_create_subnetworks = false
}

# Subnet
resource "google_compute_subnetwork" "subnet" {
  name          = "aura-subnet"
  ip_cidr_range = "10.10.0.0/24"
  region        = var.region
  network       = google_compute_network.vpc.id
}

# Cloud SQL (PostgreSQL with TimescaleDB)
resource "google_sql_database_instance" "main" {
  name             = "aura-db-instance"
  database_version = "POSTGRES_17"
  region           = var.region
  
  settings {
    tier = "db-custom-2-7680"
    
    ip_configuration {
      ipv4_enabled = true
      authorized_networks {
        name  = "gke-cluster"
        value = "0.0.0.0/0"  # TODO: Restrict to GKE cluster IP
      }
    }
    
    database_flags {
      name  = "shared_preload_libraries"
      value = "timescaledb"
    }
  }
}

resource "google_sql_database" "database" {
  name     = "aura_delhi"
  instance = google_sql_database_instance.main.name
}
