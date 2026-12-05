locals {
  root_domain = "tom-carter.dev"
  web_domain  = "games.${local.root_domain}"
  api_domain  = "api.games.${local.root_domain}"
}

data "netlify_dns_zone" "root" {
  name = local.root_domain
}

resource "netlify_dns_record" "web" {
  zone_id  = data.netlify_dns_zone.root.id
  type     = "CNAME"
  hostname = local.web_domain
  value    = "bb987df8be6eb4f6.vercel-dns-017.com."
}

resource "netlify_dns_record" "api" {
  zone_id  = data.netlify_dns_zone.root.id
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
