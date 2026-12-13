# Auth runs in the API with Better Auth (apps/api/src/auth/better-auth.ts), with users and sessions
# in the app's own database. It used to be Neon Auth; see docs/adr/0002 and docs/adr/0003.

# Signs session cookies. Generated ephemerally, so it's never written to state
ephemeral "random_password" "auth_secret" {
  length  = 48
  special = false
}

resource "vercel_project_environment_variable" "api_auth_secret" {
  project_id = vercel_project.api.id
  key        = "AUTH_SECRET"
  # Write-only: set once on create. Rotating it signs everyone out: run
  # `terraform apply -replace=vercel_project_environment_variable.api_auth_secret`
  value_wo  = ephemeral.random_password.auth_secret.result
  target    = local.api_env_targets
  sensitive = true
}
