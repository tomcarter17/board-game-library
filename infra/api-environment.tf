data "vercel_team_config" "team" {
  id = local.vercel_team_id
}

locals {
  # Vercel names preview deployments <project>-<hash>-<team>.<suffix> and branch previews
  # <project>-git-<branch>-<team>.<suffix>. `*` matches within one hostname label (apps/api/src/allowed-origins.ts)
  web_preview_origin_pattern = "https://${vercel_project.web.name}-*-${data.vercel_team_config.team.slug}.${coalesce(data.vercel_team_config.team.preview_deployment_suffix, "vercel.app")}"

  # Targets for the API's runtime config: every deployment talks to the Neon database
  api_env_targets = ["production", "preview"]

  api_env = {
    # Serverless functions open many short-lived connections, so use Neon's pooled (pgbouncer) host
    POSTGRES_HOST = neon_project.app.database_host_pooler
    POSTGRES_PORT = "5432"
    POSTGRES_DB   = neon_database.main.name
    POSTGRES_USER = neon_role.app.name
    # Neon only accepts TLS connections
    POSTGRES_SSL = "true"
    # The web app's custom domain and its preview deployments. CORS isn't what protects the API
    # (every request needs a JWT from /api/auth/token), so a pattern is fine here. Auth also only
    # accepts state-changing requests from these origins
    ALLOWED_ORIGINS = join(",", [
      "https://${local.web_domain}",
      local.web_preview_origin_pattern,
    ])
    # Where browsers reach auth (through the web app's proxy), and the issuer of the API's tokens.
    # Preview deployments of the web app sign in against production too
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
