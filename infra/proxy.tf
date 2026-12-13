# Shared by the web app and the API, which answers requests only when it's present: browsers reach
# the API only through the web app's /api proxy (apps/api/src/proxy/require-proxy.ts). Kept in state
# (unlike AUTH_SECRET) because both projects need the same value, and replacing either variable on
# its own would otherwise give them different ones
resource "random_password" "proxy_secret" {
  length  = 48
  special = false
}

resource "vercel_project_environment_variable" "api_proxy_secret" {
  project_id = vercel_project.api.id
  key        = "PROXY_SECRET"
  value      = random_password.proxy_secret.result
  target     = local.api_env_targets
  sensitive  = true
}

resource "vercel_project_environment_variable" "web_proxy_secret" {
  project_id = vercel_project.web.id
  key        = "PROXY_SECRET"
  value      = random_password.proxy_secret.result
  target     = local.web_env_targets
  sensitive  = true
}

# Renamed from auth_proxy_secret (AUTH_PROXY_SECRET). Moving them keeps the generated secret
moved {
  from = random_password.auth_proxy_secret
  to   = random_password.proxy_secret
}

moved {
  from = vercel_project_environment_variable.api_auth_proxy_secret
  to   = vercel_project_environment_variable.api_proxy_secret
}

moved {
  from = vercel_project_environment_variable.web_auth_proxy_secret
  to   = vercel_project_environment_variable.web_proxy_secret
}
