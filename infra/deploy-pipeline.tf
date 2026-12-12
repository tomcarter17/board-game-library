# Production deploys of the API and the web app run from GitHub Actions (.github/workflows/deploy.yml):
# the API first, so database migrations are applied before new code goes live, then the web app.
# Vercel's own Git deploys for `main` are turned off in apps/api/vercel.json and apps/web/vercel.json;
# preview deploys for other branches are unchanged.

locals {
  github_repo_name = split("/", local.github_repo)[1]

  # The provider has no default team set, so vercel_project.*.team_id is null. Team ID from
  # Vercel dashboard → Team Settings → General → "Team ID" (not a secret).
  vercel_team_id = "team_u8Z0pgz1kuIfYSdu9XRrqBPC"
}

# Scopes deploy secrets to jobs that declare `environment: production`, and records deployments in GitHub
resource "github_repository_environment" "production" {
  repository  = local.github_repo_name
  environment = "production"
}

# A token that can only act on the API project, used by the workflow's Vercel CLI calls.
# Its value is stored in Terraform state (encrypted in S3). To rotate: terraform apply -replace=vercel_user_token.github_actions_api
resource "vercel_user_token" "github_actions_api" {
  name       = "github-actions-deploy-api"
  team_id    = local.vercel_team_id
  project_id = vercel_project.api.id
}

resource "github_actions_environment_secret" "vercel_api_token" {
  repository  = local.github_repo_name
  environment = github_repository_environment.production.environment
  secret_name = "VERCEL_API_TOKEN"
  value       = vercel_user_token.github_actions_api.bearer_token
}

moved {
  from = github_actions_environment_secret.vercel_token
  to   = github_actions_environment_secret.vercel_api_token
}

# The same for the web project, so each deploy job can only touch its own project.
# To rotate: terraform apply -replace=vercel_user_token.github_actions_web
resource "vercel_user_token" "github_actions_web" {
  name       = "github-actions-deploy-web"
  team_id    = local.vercel_team_id
  project_id = vercel_project.web.id
}

resource "github_actions_environment_secret" "vercel_web_token" {
  repository  = local.github_repo_name
  environment = github_repository_environment.production.environment
  secret_name = "VERCEL_WEB_TOKEN"
  value       = vercel_user_token.github_actions_web.bearer_token
}

locals {
  deploy_variables = {
    VERCEL_ORG_ID         = local.vercel_team_id
    VERCEL_API_PROJECT_ID = vercel_project.api.id
    VERCEL_WEB_PROJECT_ID = vercel_project.web.id
    # Migrations use the direct (non-pooled) host; pgbouncer can interfere with migration transactions
    POSTGRES_HOST = neon_project.app.database_host
    POSTGRES_DB   = neon_database.main.name
    POSTGRES_USER = neon_role.app.name
  }
}

resource "github_actions_environment_variable" "deploy" {
  for_each = local.deploy_variables

  repository    = local.github_repo_name
  environment   = github_repository_environment.production.environment
  variable_name = each.key
  value         = each.value
}

# POSTGRES_PASSWORD is deliberately not managed here: Neon only exposes it ephemerally and GitHub
# secrets have no write-only field, so managing it would put it in state. Set it once with:
#   gh secret set POSTGRES_PASSWORD --env production --repo tomcarter17/board-game-library

# Lets the end-to-end tests (apps/e2e, run by .github/workflows/quality.yml) create and delete their
# temporary Neon branches. It can't reach other projects, but within this one it can change or delete
# any branch, production included. Protecting the production branch would stop that, but protected
# branches need a paid Neon plan.
# Its value is stored in Terraform state. To rotate: terraform apply -replace=neon_org_api_key.github_actions_e2e
resource "neon_org_api_key" "github_actions_e2e" {
  name       = "github-actions-e2e"
  org_id     = neon_project.app.org_id
  project_id = neon_project.app.id
}

# A repository secret, not an environment one: the end-to-end tests run on every branch and PR,
# without the production environment
resource "github_actions_secret" "neon_api_key" {
  repository  = local.github_repo_name
  secret_name = "NEON_API_KEY"
  value       = neon_org_api_key.github_actions_e2e.key
}
