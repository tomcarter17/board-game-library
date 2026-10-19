terraform {
  required_providers {
    deno = {
      source = "denoland/deno"
    }
    aws = {
      source = "hashicorp/aws"
    }
  }

  required_version = "1.16.6"
}

provider "aws" {
  region = "eu-west-2"
}

provider "deno" {}
