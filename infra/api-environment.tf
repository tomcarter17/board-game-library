locals {
  api_env = {
    # Serverless functions open many short-lived connections, so use Neon's pooled (pgbouncer) host
    POSTGRES_HOST = neon_project.app.database_host_pooler
    POSTGRES_PORT = "5432"
    POSTGRES_DB   = neon_database.main.name
    POSTGRES_USER = neon_role.app.name
    # Neon only accepts TLS connections
    POSTGRES_SSL = "true"
    # The web app's custom domain. Every client reaches the API, auth included, through its proxy,
    # and requests that change state must come from it or APP_ORIGINS (CSRF protection)
    WEB_ORIGIN = "https://${local.web_domain}"
    # The mobile app's URL scheme (apps/mobile/app.json). It sends this as Origin through the web
    # app's proxy, and the API trusts it alongside WEB_ORIGIN (docs/adr/0005)
    APP_ORIGINS = "boardgamelibrary://"
  }
}

resource "vercel_project_environment_variable" "api" {
  for_each = local.api_env

  project_id = vercel_project.api.id
  key        = each.key
  value      = each.value
  target     = ["production"]
  sensitive  = false
}

# Read the role's password at plan/apply time without ever writing it to state
ephemeral "neon_role" "app" {
  project_id = neon_project.app.id
  branch_id  = neon_project.app.branch.id
  name       = neon_role.app.name
}

resource "vercel_project_environment_variable" "api_postgres_password" {
  project_id = vercel_project.api.id
  key        = "POSTGRES_PASSWORD"
  # Write-only: Terraform can't detect drift or a rotated password. After rotating it in Neon,
  # run `terraform apply -replace=vercel_project_environment_variable.api_postgres_password`
  value_wo  = ephemeral.neon_role.app.password
  target    = ["production"]
  sensitive = true
}

# BGG search is optional: without a token the API runs with it turned off. It's on, using the token of
# the app registered at https://boardgamegeek.com/applications. Kept separate from the token because
# an ephemeral value can't decide whether the resource exists, and committed so later applies don't
# remove it
variable "bgg_enabled" {
  type    = bool
  default = true
}

variable "bgg_api_token" {
  type      = string
  default   = null
  ephemeral = true
  sensitive = true
}

resource "vercel_project_environment_variable" "api_bgg_api_token" {
  count = var.bgg_enabled ? 1 : 0

  project_id = vercel_project.api.id
  key        = "BGG_API_TOKEN"
  # Write-only, so the token never lands in state. To change it, run
  # `TF_VAR_bgg_api_token=... terraform apply -replace='vercel_project_environment_variable.api_bgg_api_token[0]'`
  value_wo  = var.bgg_api_token
  target    = ["production"]
  sensitive = true
}

# Barcode lookup is optional too: without a key the API runs with it turned off. Once GameUPC has
# sent a production key, change the default to true and run `TF_VAR_gameupc_api_key=... terraform
# apply` (with the BGG token too). The API uses GameUPC's production server by default
variable "gameupc_enabled" {
  type    = bool
  default = false
}

variable "gameupc_api_key" {
  type      = string
  default   = null
  ephemeral = true
  sensitive = true
}

resource "vercel_project_environment_variable" "api_gameupc_api_key" {
  count = var.gameupc_enabled ? 1 : 0

  project_id = vercel_project.api.id
  key        = "GAMEUPC_API_KEY"
  # Write-only, so the key never lands in state. To change it, run
  # `TF_VAR_gameupc_api_key=... terraform apply -replace='vercel_project_environment_variable.api_gameupc_api_key[0]'`
  value_wo  = var.gameupc_api_key
  target    = ["production"]
  sensitive = true
}
