# Casa Dana

Booking site and back-office for two holiday villas. `apps/web` is React,
Vite, TanStack Router/Query and paraglide i18n (fr, en, es). `apps/api` is Go
(chi, pgx, sqlc). `packages/contract` (zod + oRPC) is the one source of the
API's shape.

- Run: `make backend` (api + postgres in docker), `make front`.
- Gates, all run by CI (`.github/workflows/quality.yml`): `bun run check`,
  `bun run test`, and from `apps/api` `go test -tags integration ./...`
  (Postgres through testcontainers, needs Docker).
- After editing the contract: `bun run --cwd packages/contract generate`, then
  from `apps/api` `go generate ./internal/contractapi`. After editing SQL
  queries or migrations: `go run github.com/sqlc-dev/sqlc/cmd/sqlc@v1.31.1 generate`.
- Open PRs against `develop` (deploys to demo). `main` is prod and only
  merges `develop`.
- UI work follows the design system in `apps/web/DESIGN.md`. A missing type
  role, Button variant or component goes in `apps/web/GAPS.md`, not a literal.
- Before using ui-sdk, follow the ui-sdk skill if it's installed, and read
  `apps/web/node_modules/@ui-sdk/react/docs/llms.txt`. To build a new
  component, also search `apps/web/node_modules/@ui-sdk/react/docs/core.md`
  by heading, and read `rendering.md` next to it.
