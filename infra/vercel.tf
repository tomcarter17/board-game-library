locals {
  vercel_region     = "lhr1"
  github_repo       = "tomcarter17/board-game-library"
  production_branch = "main"
}

resource "vercel_project" "api" {
  name           = "board-game-library-api"
  framework      = "hono"
  root_directory = "apps/api"

  git_repository = {
    type              = "github"
    repo              = local.github_repo
    production_branch = local.production_branch
  }

  enable_affected_projects_deployments = true

  resource_config = {
    function_default_regions = [local.vercel_region]
  }
}

resource "vercel_project" "web" {
  name           = "board-game-library-web"
  framework      = "tanstack-start"
  root_directory = "apps/web"

  git_repository = {
    type              = "github"
    repo              = local.github_repo
    production_branch = local.production_branch
  }

  enable_affected_projects_deployments = true

  resource_config = {
    function_default_regions = [local.vercel_region]
  }
}
