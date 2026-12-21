# board-game-library

Run `make` to list shortcuts for common tasks: dev servers, checks, database migrations and Terraform.

## Infrastructure credentials

`make tf-init`, `tf-plan`, `tf-apply` and `tf-output` need credentials for the providers in `infra/`:

- **AWS** (state backend): sign in with IAM Identity Center, e.g. `aws sso login --profile sso-admin` with `AWS_PROFILE=sso-admin`.
- **GitHub**: `GITHUB_TOKEN`, or the `gh` CLI's token when it isn't set.
- **Netlify, Neon and Vercel**: `NETLIFY_API_TOKEN`, `NEON_API_KEY` and `VERCEL_API_TOKEN`.

Keep the tokens in 1Password and list their [secret references](https://developer.1password.com/docs/cli/secret-references/) in a gitignored `.env` at the repository root:

```sh
NETLIFY_API_TOKEN=op://Personal/Netlify/credential
```

When `.env` exists, the Makefile runs Terraform through `op run --env-file=.env`, which resolves the references for that command only. Tokens that aren't listed there are read from your shell environment.
