# Where the web app's server sends API requests: its own (SSR) and the browser's, which reach it through
# the web app's /api proxy. Only server code reads it, so it isn't in the browser bundle
resource "vercel_project_environment_variable" "web_api_url" {
  project_id = vercel_project.web.id
  key        = "API_URL"
  value      = "https://${local.api_domain}/api"
  target     = ["production"]
  sensitive  = false
}
