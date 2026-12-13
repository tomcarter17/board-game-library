locals {
  # Targets for the API's runtime config. There are no preview deployments (apps/api/vercel.json)
  api_env_targets = ["production"]

  api_env = {
    # Serverless functions open many short-lived connections, so use Neon's pooled (pgbouncer) host
    POSTGRES_HOST = neon_project.app.database_host_pooler
    POSTGRES_PORT = "5432"
    POSTGRES_DB   = neon_database.main.name
    POSTGRES_USER = neon_role.app.name
    # Neon only accepts TLS connections
    POSTGRES_SSL = "true"
    # The web app's custom domain. Requests that change state must come from it (CSRF protection)
    ALLOWED_ORIGINS = "https://${local.web_domain}"
    # Where browsers reach auth (through the web app's proxy)
    AUTH_BASE_URL = "https://${local.web_domain}"
  }
}

resource "vercel_project_environment_variable" "api" {
  for_each = local.api_env

  project_id = vercel_project.api.id
  key        = each.key
  value      = each.value
  target     = local.api_env_targets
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
  target    = local.api_env_targets
  sensitive = true
}
