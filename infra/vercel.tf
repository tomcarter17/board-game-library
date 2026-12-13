locals {
  vercel_region = "lhr1"
}

resource "vercel_project" "api" {
  name           = "board-game-library-api"
  framework      = "hono"
  root_directory = "apps/api"

  # Public: the API answers only requests carrying PROXY_SECRET, which only the web app has
  # (src/proxy/require-proxy.ts)
  vercel_authentication = {
    deployment_type = "none"
  }

  resource_config = {
    function_default_regions = [local.vercel_region]
  }
}

resource "vercel_project" "web" {
  name           = "board-game-library-web"
  framework      = "tanstack-start"
  root_directory = "apps/web"

  # Require a Vercel login for every deployment, including the production domain
  vercel_authentication = {
    deployment_type = "all_deployments"
  }

  resource_config = {
    function_default_regions = [local.vercel_region]
  }
}
