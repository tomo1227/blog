.PHONY: install
install:
	bun i

.PHONY: ci
ci:
	bun i --frozen-lockfile

.PHONY: update
update:
	bun update

.PHONY: run
run:
	bun run dev

.PHONY: build
build:
	bun run build

.PHONY: post
post:
	bun run post

.PHONY: login
login:
	bun run login

.PHONY: deploy
deploy:
	bun run deploy -- --env production

.PHONY: up
up:
	docker compose up -d

.PHONY: down
down:
	docker compose down

.PHONY: prune
prune:
	docker system prune -a

.PHONY: delete
delete:
	docker-compose down --rmi all --volumes --remove-orphans

.PHONY: log
log:
	docker compose logs -f

.PHONY: css
css:
	bunx @tailwindcss/cli -i ./app/tailwind.css -o ./static/assets/tailwind.css --watch

.PHONY: apm_ci
apm_ci:
	apm install --frozen
