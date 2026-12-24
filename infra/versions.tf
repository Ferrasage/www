terraform {
  required_version = ">= 1.8" # OpenTofu

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "5.30.1" # Exact pin: last release before the HashiCorp CI incident of 2026-12-05.
    }
  }

  # State is local until a shared backend is chosen. Set one before a second person runs apply.
}

# Reads the access token from the VERCEL_API_TOKEN environment variable. Never put it in a file.
provider "vercel" {
  team = var.team_id
}
