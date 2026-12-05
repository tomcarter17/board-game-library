terraform {
  required_providers {
    aws = {
      source = "hashicorp/aws"
    }
    github = {
      source  = "integrations/github"
      version = "~> 6.13"
    }
    neon = {
      source  = "neondatabase/neon"
      version = "0.19.0-beta.4"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.7"
    }
    netlify = {
      source  = "netlify/netlify"
      version = "~> 0.4.4"
    }
    vercel = {
      source  = "vercel/vercel"
      version = "~> 4.0"
    }
  }

  required_version = "1.17.3"
}

provider "aws" {
  region = "eu-west-2"
}

# Authenticates with the GITHUB_TOKEN environment variable, e.g. GITHUB_TOKEN=$(gh auth token)
provider "github" {
  owner = "tomcarter17"
}

provider "neon" {}

# Authenticates with the NETLIFY_API_TOKEN environment variable
provider "netlify" {}

provider "vercel" {}
