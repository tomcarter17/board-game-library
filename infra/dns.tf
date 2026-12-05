locals {
  root_domain = "tom-carter.dev"
  web_domain  = "games.${local.root_domain}"
  api_domain  = "api.games.${local.root_domain}"

  # Vercel's generic CNAME target, valid for any project
  vercel_cname_target = "cname.vercel-dns.com"
}

# The zone is managed by hand in Netlify; Terraform only owns the records below
data "netlify_dns_zone" "root" {
  name = local.root_domain
}

resource "netlify_dns_record" "web" {
  zone_id  = data.netlify_dns_zone.root.id
  type     = "CNAME"
  hostname = local.web_domain
  value    = local.vercel_cname_target
}

resource "netlify_dns_record" "api" {
  zone_id  = data.netlify_dns_zone.root.id
  type     = "CNAME"
  hostname = local.api_domain
  value    = local.vercel_cname_target
}

resource "vercel_project_domain" "web" {
  project_id = vercel_project.web.id
  domain     = local.web_domain
}

resource "vercel_project_domain" "api" {
  project_id = vercel_project.api.id
  domain     = local.api_domain
}
