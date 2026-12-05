# Neon Auth (managed Better Auth) on the project's default branch. Users and sessions live in the
# `neon_auth` schema of the main database.
resource "neon_auth" "app" {
  project_id    = neon_project.app.id
  branch_id     = neon_project.app.branch.id
  database_name = neon_database.main.name

  # Lets local dev servers (any localhost port) sign in against this branch
  allow_localhost = true

  email_and_password = {
    enabled = true
    # Must match `emailAndPassword.requireEmailVerification` in the web app's AuthProvider
    require_email_verification = false
  }

  # Keep users and sessions if this resource is ever destroyed
  delete_data_on_destroy = false

  lifecycle {
    # Neon can't re-enable Neon Auth on a branch once it's been disabled, so destroying or replacing
    # this resource would rule out auth on the production branch for good
    prevent_destroy = true
  }
}

# Origins Neon Auth will redirect back to after sign-in. Localhost is covered by allow_localhost.
# Like the API's ALLOWED_ORIGINS, only the web app's custom domain is trusted, not *.vercel.app
resource "neon_auth_trusted_domain" "web" {
  project_id = neon_auth.app.project_id
  branch_id  = neon_auth.app.branch_id
  domain     = "https://${local.web_domain}"
}

output "neon_auth_url" {
  description = "Neon Auth base URL, for NEON_AUTH_BASE_URL in apps/web/.env"
  value       = neon_auth.app.base_url
}

output "neon_auth_jwks_url" {
  description = "Neon Auth signing keys, for NEON_AUTH_JWKS_URL in apps/api/.env"
  value       = neon_auth.app.jwks_url
}
