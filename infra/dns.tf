# The DNS zone is owned by the shared-infrastructure repo, which exposes it as outputs
data "terraform_remote_state" "shared" {
  backend = "s3"
  config = {
    bucket = "all-projects-tf-state"
    key    = "shared-infrastructure.tfstate"
    region = "eu-west-2"
  }
}

locals {
  root_domain = data.terraform_remote_state.shared.outputs.root_domain
  dns_zone_id = data.terraform_remote_state.shared.outputs.dns_zone_id
  web_domain  = "games.${local.root_domain}"
  api_domain  = "api.games.${local.root_domain}"
}

resource "netlify_dns_record" "web" {
  zone_id  = local.dns_zone_id
  type     = "CNAME"
  hostname = local.web_domain
  value    = "bb987df8be6eb4f6.vercel-dns-017.com."
}

resource "netlify_dns_record" "api" {
  zone_id  = local.dns_zone_id
  type     = "CNAME"
  hostname = local.api_domain
  value    = "0f48838dd8385598.vercel-dns-017.com."
}

resource "vercel_project_domain" "web" {
  project_id = vercel_project.web.id
  domain     = local.web_domain
}

resource "vercel_project_domain" "api" {
  project_id = vercel_project.api.id
  domain     = local.api_domain
}
