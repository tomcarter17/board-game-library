locals {
  # Targets for the web app's server-side config
  web_env_targets = ["production", "preview"]
}

# Read by the web app's server only: SSR calls the API directly, and the browser goes through the
# web app's /api proxy route, so the API's URL is never needed in the browser
resource "vercel_project_environment_variable" "web_api_url" {
  project_id = vercel_project.web.id
  key        = "API_URL"
  value      = "https://${vercel_project.api.name}.vercel.app/api"
  target     = local.web_env_targets
  sensitive  = false
}

resource "vercel_project_environment_variable" "web_api_protection_bypass_secret" {
  project_id = vercel_project.web.id
  key        = "API_PROTECTION_BYPASS_SECRET"
  value      = vercel_project.api.protection_bypass_for_automation_secret
  target     = local.web_env_targets
  sensitive  = true
}
