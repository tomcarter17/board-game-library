resource "neon_project" "app" {
  name       = "board-game-library"
  org_id     = "org-young-wildflower-91272604"
  region_id  = "aws-eu-west-2"
  pg_version = "18"
}

resource "neon_role" "app" {
  project_id = neon_project.app.id
  branch_id  = neon_project.app.branch.id
  name       = "neondb_owner"
}

resource "neon_database" "main" {
  project_id = neon_project.app.id
  branch_id  = neon_project.app.branch.id
  name       = "neondb"
  owner_name = neon_role.app.name
}
