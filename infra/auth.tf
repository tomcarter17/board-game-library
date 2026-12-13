# Auth runs in the API with Better Auth (apps/api/src/auth/better-auth.ts), with users, sessions and
# signing keys in the app's own database. It used to be Neon Auth; see docs/adr/0002.

# Encrypts the token signing keys in the database and signs session cookies. Generated
# ephemerally, so it's never written to state
ephemeral "random_password" "auth_secret" {
  length  = 48
  special = false
}

resource "vercel_project_environment_variable" "api_auth_secret" {
  project_id = vercel_project.api.id
  key        = "AUTH_SECRET"
  # Write-only: set once on create. Rotating it signs everyone out and makes the stored signing keys
  # unusable, so delete the rows in the `jwks` table first (new keys are made on demand), then run
  # `terraform apply -replace=vercel_project_environment_variable.api_auth_secret`
  value_wo  = ephemeral.random_password.auth_secret.result
  target    = local.api_env_targets
  sensitive = true
}

# Shared by the web app's /api/auth proxy and the API, which answers auth requests only when it's
# present. Kept in state (unlike the secrets above) because both projects need the same value, and
# replacing either variable on its own would otherwise give them different ones
resource "random_password" "auth_proxy_secret" {
  length  = 48
  special = false
}

resource "vercel_project_environment_variable" "api_auth_proxy_secret" {
  project_id = vercel_project.api.id
  key        = "AUTH_PROXY_SECRET"
  value      = random_password.auth_proxy_secret.result
  target     = local.api_env_targets
  sensitive  = true
}

resource "vercel_project_environment_variable" "web_auth_proxy_secret" {
  project_id = vercel_project.web.id
  key        = "AUTH_PROXY_SECRET"
  value      = random_password.auth_proxy_secret.result
  target     = local.web_env_targets
  sensitive  = true
}
