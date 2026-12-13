locals {
  # Targets for the web app's config (build-time VITE_ variables and server-side ones)
  web_env_targets = ["production", "preview"]
}

# Called from both the browser and SSR with a JWT from /api/auth/token. VITE_ variables are inlined into the
# browser bundle at build time
resource "vercel_project_environment_variable" "web_api_url" {
  project_id = vercel_project.web.id
  key        = "VITE_API_URL"
  value      = "https://${local.api_domain}/api"
  target     = local.web_env_targets
  sensitive  = false
}
