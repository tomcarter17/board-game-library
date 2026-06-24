terraform {
  backend "s3" {
    bucket       = "all-projects-tf-state"
    key          = "board-game-library.tfstate"
    region       = "eu-west-2"
    encrypt      = true
    use_lockfile = true
  }
}
