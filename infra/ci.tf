# CI (.github/workflows/quality.yml) signs in to Docker Hub to pull the end-to-end tests' Postgres
# image, because Docker Hub rate-limits anonymous pulls and GitHub's runners share IPs. Both the
# username and the token must be set: the runner rejects an empty username rather than pulling
# anonymously, so the end-to-end job fails until they are.
#
# To set it up:
#   1. Create a Docker Hub personal access token with "Public Repo Read-only" access, and set it
#      once with `gh secret set DOCKERHUB_TOKEN --repo tomcarter17/board-game-library`. It's not
#      managed here for the same reason as POSTGRES_PASSWORD (deploy-pipeline.tf): GitHub secrets
#      have no write-only field, so it would land in state.
#   2. Set the default below to the account's username (it isn't secret) and run `make tf-apply`.

variable "dockerhub_username" {
  type        = string
  description = "Docker Hub account CI pulls images as"
  default     = "tomcarter107"
}

resource "github_actions_variable" "dockerhub_username" {
  count = var.dockerhub_username != null ? 1 : 0

  repository    = local.github_repo_name
  variable_name = "DOCKERHUB_USERNAME"
  value         = var.dockerhub_username
}
