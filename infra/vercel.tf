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

  lifecycle {
    # The privacy policy must say how to contact us before the public can sign up. Checked while
    # planning, so it stops the change rather than reporting it afterwards
    postcondition {
      condition = (
        self.vercel_authentication.deployment_type != "none" ||
        !strcontains(file("${path.module}/../apps/web/src/features/legal/contact.ts"), "= null")
      )
      error_message = "Set CONTACT_EMAIL in apps/web/src/features/legal/contact.ts before making the web app public."
    }
  }
}
