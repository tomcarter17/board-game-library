terraform {
  required_providers {
    aws = {
      source = "hashicorp/aws"
    }
    neon = {
      source  = "neondatabase/neon"
      version = "0.19.0-beta.4"
    }
    vercel = {
      source  = "vercel/vercel"
      version = "~> 4.0"
    }
  }

  required_version = "1.17.2"
}

provider "aws" {
  region = "eu-west-2"
}

provider "neon" {}

provider "vercel" {}
