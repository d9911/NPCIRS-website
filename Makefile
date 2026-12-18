# NPCIRS: one entry point. Each app keeps its own package.json and scripts;
# this file only orchestrates them. Run `make` to see the commands.

COMPOSE := docker compose -f deploy/compose.yaml
APPS    := apps/api apps/web

.DEFAULT_GOAL := help
.PHONY: help install dev db db-stop api web up down logs build check lint typecheck test format deploy-vercel clean db-reset

help: ## Show this list
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies of every app
	@for app in $(APPS); do echo "→ $$app"; npm ci --prefix $$app || exit 1; done

dev: db ## Run Postgres in Docker, API and web in watch mode (http://localhost:5180)
	@test -f apps/api/.env || cp apps/api/.env.example apps/api/.env
	@$(MAKE) -j2 api web

db: ## Start only Postgres
	$(COMPOSE) up -d --wait db

db-reset: ## Drop the database volume and start Postgres again (schema and seeds load on the next API start)
	$(COMPOSE) down -v
	$(COMPOSE) up -d --wait db

db-stop: ## Stop Postgres
	$(COMPOSE) stop db

api:
	npm run dev --prefix apps/api

web:
	npm run dev --prefix apps/web

up: ## Build and run the whole stack in Docker (http://localhost:8090)
	$(COMPOSE) up -d --build --wait

down: ## Stop the Docker stack
	$(COMPOSE) down

logs: ## Follow logs of the Docker stack
	$(COMPOSE) logs -f

build: ## Production build of every app
	@for app in $(APPS); do npm run build --prefix $$app || exit 1; done

lint: ## ESLint everywhere, plus the FSD linter (steiger) for the web app
	@for app in $(APPS); do npm run lint --prefix $$app || exit 1; done

typecheck: ## TypeScript in every app
	@for app in $(APPS); do npm run typecheck --prefix $$app || exit 1; done

test: ## Unit tests (Vitest)
	@for app in $(APPS); do npm test --prefix $$app || exit 1; done

check: typecheck lint test ## Everything CI runs

format: ## Prettier and ESLint autofix in every app
	@for app in $(APPS); do npm run format --prefix $$app || exit 1; done

deploy-vercel: ## Deploy the web app to Vercel (set VITE_API_URL to a public API first)
	cd apps/web && npx vercel deploy --prod

clean: ## Remove node_modules and build output
	rm -rf $(addsuffix /node_modules,$(APPS)) $(addsuffix /dist,$(APPS))
