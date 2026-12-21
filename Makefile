# Shortcuts for common tasks. Run `make` (or `make help`) to list them.
# Extra arguments can be passed through with ARGS, e.g. `make tf-plan ARGS="-target=neon_project.app"`

.DEFAULT_GOAL := help

API_DIR := apps/api
MOBILE_DIR := apps/mobile
# For `make mobile-e2e`: the platform to test and the bundler's address
PLATFORM ?= ios
METRO_URL ?= http://localhost:8081
# adb is often not on PATH; fall back to Android Studio's default SDK location
ADB ?= $(or $(shell command -v adb),$(HOME)/Library/Android/sdk/platform-tools/adb)
INFRA_DIR := infra
COMPOSE := docker compose -f $(API_DIR)/compose.yaml
# The GitHub provider reads GITHUB_TOKEN; fall back to the gh CLI's token when it isn't set.
# When a .env of 1Password secret references exists, `op run` resolves them for the command.
OP_RUN := $(if $(wildcard .env),op run --env-file=.env --)
TF := GITHUB_TOKEN="$${GITHUB_TOKEN:-$$(gh auth token)}" $(OP_RUN) terraform -chdir=$(INFRA_DIR)

.PHONY: help
help: ## List the available commands
	@awk 'BEGIN { FS = ":.*## " } \
		/^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) } \
		/^[a-zA-Z0-9_-]+:.*## / { printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

##@ Development

.PHONY: install
install: ## Install dependencies
	bun install

.PHONY: dev
dev: db-up ## Start the local database and all apps in dev mode
	bun run dev

.PHONY: storybook
storybook: ## Start Storybook for the web app
	bun run --cwd apps/web storybook

##@ Mobile (Expo app in apps/mobile; see its README)

# The app reads its API URL from here. Created from the example the first time, without
# overwriting a copy that's been edited
$(MOBILE_DIR)/.env.local:
	cp $(MOBILE_DIR)/.env.example $@
	@echo "Created $@. Edit EXPO_PUBLIC_API_URL if the app can't reach the API on localhost"

.PHONY: mobile
mobile: $(MOBILE_DIR)/.env.local ## Start the Expo bundler for an installed development build
	bun run --cwd $(MOBILE_DIR) start

.PHONY: mobile-ios
mobile-ios: $(MOBILE_DIR)/.env.local ## Build the iOS development build and open it in a simulator
	cd $(MOBILE_DIR) && bunx expo run:ios $(ARGS)

.PHONY: mobile-android
mobile-android: $(MOBILE_DIR)/.env.local ## Build the Android development build and open it in an emulator
	cd $(MOBILE_DIR) && bunx expo run:android $(ARGS)

# Gets the bundler ready for the end-to-end flows on BUNDLE_PLATFORMS
BUNDLE_PLATFORMS ?= $(PLATFORM)
.PHONY: mobile-bundler-ready
mobile-bundler-ready:
	@curl -sf $(METRO_URL)/status >/dev/null || { echo "The bundler isn't running: start it with make mobile"; exit 1; }
	@# Let a running Android emulator reach the bundler at localhost
	@case "$(BUNDLE_PLATFORMS)" in *android*) $(ADB) get-state >/dev/null 2>&1 && \
		$(ADB) reverse tcp:8081 tcp:8081 >/dev/null;; esac; true
	@# Build the bundles up front, so the app doesn't sit on Metro's loading screen during a flow
	@for platform in $(BUNDLE_PLATFORMS); do \
		curl -sf -o /dev/null "$(METRO_URL)/.expo/.virtual-metro-entry.bundle?platform=$$platform&dev=true"; done

.PHONY: mobile-e2e
mobile-e2e: mobile-bundler-ready ## Run the mobile end-to-end flows (PLATFORM=android for Android). Needs `make mobile`
	cd $(MOBILE_DIR) && MAESTRO_CLI_NO_ANALYTICS=1 maestro --platform $(PLATFORM) test \
		-e METRO_URL=$(METRO_URL) $(ARGS) .maestro

.PHONY: mobile-e2e-studio
mobile-e2e-studio: BUNDLE_PLATFORMS := ios android
mobile-e2e-studio: mobile-bundler-ready ## Open the end-to-end flows in the Maestro Studio app. Needs `make mobile`
	@open -Ra "Maestro Studio" 2>/dev/null || { echo "Maestro Studio isn't installed: download it from https://studio.maestro.dev/MaestroStudio.dmg"; exit 1; }
	open -a "Maestro Studio"
	@echo "In Maestro Studio, open $(CURDIR)/$(MOBILE_DIR)/.maestro as the workspace and pick a device at the top"

.PHONY: mobile-clean
mobile-clean: ## Delete the generated native projects, so the next build picks up app.json changes
	rm -rf $(MOBILE_DIR)/ios $(MOBILE_DIR)/android

.PHONY: mobile-doctor
mobile-doctor: ## Check the app's config and that its packages match the Expo SDK
	cd $(MOBILE_DIR) && bunx expo-doctor

##@ Quality

.PHONY: check
check: quality typecheck test ## Run every check that CI runs (except e2e)

.PHONY: test
test: ## Run unit tests
	bun run test

.PHONY: e2e
e2e: db-up ## Run end-to-end tests, each run in its own new database on the local Postgres
	bun run e2e

.PHONY: typecheck
typecheck: ## Type-check every package
	bun run typecheck

.PHONY: quality
quality: ## Lint and check formatting
	bun run quality

.PHONY: fix
fix: ## Fix lint and formatting issues
	bun run quality:fix

##@ Database (local Postgres in Docker, configured by apps/api/.env)

.PHONY: db-up
db-up: ## Start the local database
	$(COMPOSE) up -d --wait db

.PHONY: db-down
db-down: ## Stop the local database (keeps its data)
	$(COMPOSE) down

.PHONY: db-logs
db-logs: ## Follow the local database's logs
	$(COMPOSE) logs -f db

.PHONY: db-generate
db-generate: ## Generate a migration from schema changes
	bun run --cwd $(API_DIR) db:generate $(ARGS)

.PHONY: db-migrate
db-migrate: db-up ## Apply pending migrations to the local database
	bun run --cwd $(API_DIR) db:migrate

.PHONY: db-studio
db-studio: db-up ## Open Drizzle Studio
	bun run --cwd $(API_DIR) db:studio

.PHONY: db-reset
db-reset: ## Delete the local database's data, then recreate and migrate it
	@printf "This deletes all data in the local database. Continue? [y/N] " && read answer && [ "$$answer" = y ]
	$(COMPOSE) down -v
	$(MAKE) db-migrate

##@ Infrastructure (Terraform in infra/)

.PHONY: tf-init
tf-init: ## Initialise Terraform (providers and state backend)
	$(TF) init $(ARGS)

.PHONY: tf-plan
tf-plan: ## Show the changes Terraform would make
	$(TF) plan $(ARGS)

.PHONY: tf-apply
tf-apply: ## Apply infrastructure changes
	$(TF) apply $(ARGS)

.PHONY: tf-output
tf-output: ## Show Terraform outputs
	$(TF) output $(ARGS)

.PHONY: tf-fmt
tf-fmt: ## Format Terraform files
	terraform -chdir=$(INFRA_DIR) fmt

.PHONY: tf-validate
tf-validate: ## Check Terraform formatting and validate the configuration
	terraform -chdir=$(INFRA_DIR) fmt -check
	terraform -chdir=$(INFRA_DIR) validate
