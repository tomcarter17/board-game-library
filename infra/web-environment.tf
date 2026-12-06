locals {
  # Targets for the web app's config (build-time VITE_ variables and server-side ones)
  web_env_targets = ["production", "preview"]
}

# Called from both the browser and SSR with a Neon Auth JWT. VITE_ variables are inlined into the
# browser bundle at build time
resource "vercel_project_environment_variable" "web_api_url" {
  project_id = vercel_project.web.id
  key        = "VITE_API_URL"
  value      = "https://${local.api_domain}/api"
  target     = local.web_env_targets
  sensitive  = false
}

# Neon Auth is reached through the web app's /api/auth proxy, so only its server needs the URL
resource "vercel_project_environment_variable" "web_neon_auth_base_url" {
  project_id = vercel_project.web.id
  key        = "NEON_AUTH_BASE_URL"
  value      = neon_auth.app.base_url
  target     = local.web_env_targets
  sensitive  = false
}

# Signs the session cache cookie the /api/auth proxy sets. Generated ephemerally, so it's never
# written to state
ephemeral "random_password" "neon_auth_cookie_secret" {
  length  = 48
  special = false
}

resource "vercel_project_environment_variable" "web_neon_auth_cookie_secret" {
  project_id = vercel_project.web.id
  key        = "NEON_AUTH_COOKIE_SECRET"
  # Write-only: set once on create. A new secret is generated on every run but never sent, so to
  # rotate it (which signs everyone out of cached sessions) run
  # `terraform apply -replace=vercel_project_environment_variable.web_neon_auth_cookie_secret`
  value_wo  = ephemeral.random_password.neon_auth_cookie_secret.result
  target    = local.web_env_targets
  sensitive = true
}
