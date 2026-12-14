# Travel Project

An AI-assisted planner for **group** trips. A group sets dates, budgets and
preferences; the system searches real flights and hotels, then uses an LLM
(Claude) with real research tools to build complete, bookable, day-by-day
itineraries — grounded in real places and real travel times, not the model's
memory. Members can compare budget tiers, vote, and request edits.

> Itinerary generation is currently **Berlin-only** (the recommendation
> service's prompt is Berlin-specific).

## Architecture

Polyglot microservices: **Java/Spring Boot** for transactional CRUD, auth and
security; **Python/FastAPI** for the search and LLM workloads. A single
**PostgreSQL** database backs everything. Deployed on OpenShift/Kubernetes.

```
  React + Vite (SPA)
        │
        ▼  (3 public base URLs — there is no API gateway)
  ┌───────────────┬────────────────┬────────────────┐
  │ auth-service  │ group-service  │ travel-service │   Java / Spring Boot
  └───────────────┴────────────────┴───────┬────────┘
                                            │ proxies / calls (internal only)
                        ┌───────────────────┼─────────────────────┐
                        ▼                   ▼                     ▼
                 search-service    recommendation-service    edit-service     Python / FastAPI
                 (SerpApi:         (Claude tool-use engine,   (versioning +
                  flights/hotels/   grounding + verification)  re-generation)
                  web search)
                        └───────────────────┴─────────────────────┘
                                            │
                                            ▼
                                   PostgreSQL (hot/cold standby in prod)
```

### Services

| Service | Stack | Exposed | Responsibility |
|---|---|---|---|
| `auth-service` | Java / Spring Boot | public | Registration, login, JWT + rotating refresh tokens, sessions, profile/settings, reference data |
| `group-service` | Java / Spring Boot | public | Travel groups, members, invitations |
| `travel-service` | Java / Spring Boot | public | Travels & versions, voting; **facade** that proxies to the internal Python services |
| `search-service` | Python / FastAPI | internal | Anti-corruption layer over SerpApi (Google Flights / Hotels / Search) |
| `recommendation-service` | Python / FastAPI | internal | The one Claude "engine": agentic tool-use loop, grounding, verification, cost optimizations |
| `edit-service` | Python / FastAPI | internal | Edits a travel by creating a new version and re-running generation with the prior plan as context |
| `frontend` | React 19 + TypeScript + Vite | public | SPA (React Query, React Router) |
| `postgres` | PostgreSQL 16 | internal | Single relational store (~45 tables) |

### How a trip is generated

1. The frontend calls `travel-service` `POST /api/v1/travels`.
2. `search-service` finds real flight & hotel offers (SerpApi).
3. `recommendation-service` runs a real **tool-use loop** with Claude: it must
   call tools for every place (`search_nearby_places`), route
   (`get_directions`) and time-sensitive fact (`search_web`), then submit a
   schema-validated itinerary via a forced final tool.
4. The result is **verified programmatically** — hallucinated places, budget
   overruns, impossible travel times and broken scheduling are caught after
   generation; prices are recomputed rather than trusted.

Generation takes minutes, so it is **asynchronous**: `POST` returns `202` with
a `job_id` and the frontend polls for status (there is no webhook/SSE).

### Key design decisions

- **Polyglot split** — Java where strict typing, transactions and the Spring
  security ecosystem pay off (auth, groups, CRUD); Python where the LLM/AI
  ecosystem is native (Anthropic SDK + Pydantic).
- **Grounding + post-hoc verification** instead of trusting the model —
  the itinerary is checked against real tool results and its arithmetic is
  recomputed. See
  [`recommendation_stage.py`](backend-python/recommendation-service/recommendation_stage.py).
- **Cost/latency optimizations** — prompt caching with rolling cache
  breakpoints, a shared place pre-fetch to cut tool round-trips, parallel
  budget-tier generation, bounded tool-iteration budgets, and multi-model
  routing (a cheap Haiku pre-filter vs. the Sonnet main loop). See
  [`claude_itinerary_client.py`](backend-python/recommendation-service/clients/claude_itinerary_client.py)
  and [`preference_filter.py`](backend-python/recommendation-service/preference_filter.py).
- **Non-destructive edits** via `travel_versions`; the edit service reuses the
  single generation engine rather than duplicating it.
- **No API gateway** — the frontend knows three base URLs directly (a
  simplicity trade-off, documented in [`docs/openapi/README.md`](docs/openapi/README.md)).

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, TanStack React Query, React Router, oxlint
- **Java services:** Spring Boot (Web, JDBC, Actuator), Spring Security Crypto, JJWT, PostgreSQL JDBC
- **Python services:** FastAPI, Pydantic, Anthropic SDK (Claude), SerpApi
- **Data:** PostgreSQL 16
- **Infra:** Docker, OpenShift/Kubernetes, Prometheus + Alertmanager + Grafana, blackbox/postgres exporters, GitHub Actions (`build.yml`, `deploy.yml`)

## External API keys

Itinerary generation needs third-party keys (auth / groups / browsing do not).
Provide them in a `.env` file next to `docker-compose.yml`:

```env
ANTHROPIC_API_KEY=...
SERPAPI_API_KEY=...
GOOGLE_MAPS_API_KEY=...
```

Without them the stack still starts — only trip generation will error.

## Running locally

```bash
# Postgres + the 3 Java services + the 3 Python services
docker compose up --build
```

| Service | Local URL |
|---|---|
| auth-service | http://localhost:8081 |
| group-service | http://localhost:8082 |
| travel-service | http://localhost:8083 |
| search-service | http://localhost:8000 |
| recommendation-service | http://localhost:8001 |
| edit-service | http://localhost:8002 |
| postgres | localhost:5432 (`traveldb` / `appuser`) |

The frontend runs separately on the host:

```bash
cd frontend
cp .env.example .env   # base URLs default to 8081/8082/8083 above
npm install
npm run dev            # http://localhost:5173
```

Useful compose commands:

```bash
docker compose logs -f recommendation-service
docker compose down       # stop
docker compose down -v    # stop + wipe the DB volume (re-runs schema.sql + seed.sql)
```

## Repository layout

```
backend-java/        auth-service, group-service, travel-service (Spring Boot)
backend-python/      search-service, recommendation-service, edit-service (FastAPI)
frontend/            React + Vite SPA
db/                  schema.sql, seed.sql
docs/openapi/        API contract + per-service OpenAPI specs
infra/k8s/           OpenShift/K8s manifests (services, postgres HA, monitoring, networking)
docker-compose.yml   local dev stack
```

See [`docs/openapi/README.md`](docs/openapi/README.md) for the API contract.

## Known limitations

These are documented in [`docs/openapi/README.md`](docs/openapi/README.md) and
worth knowing before building on top:

- **JWT is only verified in `auth-service`.** `group-service` and
  `travel-service` currently take the acting user id from the request body and
  do not verify it against a token — any client can act as any user id. A shared
  JWT filter is the intended fix.
- **Polling only** — no webhook/SSE for job completion.
- **Background jobs are single-replica.** `recommendation-service` uses FastAPI
  `BackgroundTasks`; scaling past one replica needs a real job queue.
- **Berlin-only** itinerary generation.
