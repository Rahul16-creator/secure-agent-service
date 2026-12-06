# Secure Tool-Calling Agent Service

## 1. Project overview

A small HTTP service that lets an LLM search workspaces and request workspace deletion. The API uses JWT authentication, backend authorization, rate limits, and a separate confirmation step before deletion.

## 2. Demo

- Health check: <https://secure-agent-service.vercel.app/api/health>
- API base URL: <https://secure-agent-service.vercel.app/api>

| Username | Password | Role |
| --- | --- | --- |
| `rahul` | `password123` | User |
| `admin` | `admin123` | Admin |


## 3. Architecture

```text
HTTP request -> Express routes and middleware -> JWT and stored-role checks
             -> chat controller -> Groq model -> tool executor
             -> in-memory workspace data
```

The model can request a tool, but the backend validates its arguments and independently authorizes execution. Deletion requires a second authenticated request with a short-lived confirmation token.

## 4. Technology stack

- Node.js 22 and TypeScript
- Express 5
- Groq via LangChain for tool calling
- Zod for request and tool argument validation
- JWT authentication, bcrypt password verification, and Pino structured logging
- Vitest and Supertest for tests
- Docker, Docker Compose, and GitHub Actions

## 5. Project structure

```text
src/agent/          LLM and tool-call loop
src/config/         Environment variable validation
src/controllers/    HTTP request handling
src/middleware/     Authentication, rate limits, errors
src/repositories/   Demo users and workspace data
src/routes/         Health, auth, and chat endpoints
src/security/       JWT and deletion confirmation logic
src/tools/          Tool definitions and execution checks
tests/              API and security tests
```

## 6. API documentation

All endpoints use the `/api` prefix.

### Health — `GET /api/health`

No authentication required.

```bash
curl https://secure-agent-service.vercel.app/api/health
```

### Login — `POST /api/auth/login`

Returns a bearer token. Use the demo credentials above.

```bash
curl -X POST https://secure-agent-service.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"rahul","password":"password123"}'
```

### Chat — `POST /api/chat`

Requires `Authorization: Bearer <JWT>`. Returns the assistant `answer` and a `toolCalls` array.

```bash
curl -X POST https://secure-agent-service.vercel.app/api/chat \
  -H "Authorization: Bearer <JWT>" \
  -H "Content-Type: application/json" \
  -d '{"message":"Find the Engineering workspace"}'
```

Available tools:

- `search_workspaces` searches workspace names or IDs and is available to both roles.
- `delete_workspace` is admin-only and starts a deletion confirmation; it does not delete immediately.

The deletion response includes a five-minute, single-use token and workspace ID in the `delete_workspace` item in `toolCalls`. The model is asked to include these in its answer, but check `toolCalls` if it omits them. Confirm using the same admin JWT:

```bash
curl -X POST https://secure-agent-service.vercel.app/api/chat \
  -H "Authorization: Bearer <ADMIN_JWT>" \
  -H "Content-Type: application/json" \
  -d '{"confirmation":{"token":"<CONFIRMATION_TOKEN>","workspaceId":"WS-103"}}'
```

The seeded workspaces are `WS-101` (Engineering), `WS-102` (Testing), and `WS-103` (Demo).

## 7. Security implementation

- JWT signature and expected claims are checked; permissions use the role from the user repository.
- Tool arguments are validated, and deletion authorization is enforced in the backend executor, not left to the prompt.
- Tool output is marked as untrusted context. The injection test supplies malicious text in a search result, has the model attempt deletion as a regular user, and verifies the backend denies the tool call and leaves the workspace active.
- Deletion confirmation is bound to the user and workspace, expires after five minutes, and is consumed once.
- Structured logs omit request bodies, credentials, tokens, and raw provider errors.

## 8. Run locally

Requires Node.js 22 or later and npm. Chat requests require a Groq API key.

```bash
npm ci
cp .env.example .env
```

Set `JWT_SECRET` in `.env` to a random value of at least 32 characters and add your `GROQ_API_KEY`. Start the service with:

```bash
npm run dev
```

The API is available at `http://localhost:3000/api`. Health and login work without a Groq key; chat returns `503` until one is configured.

### Run with Docker instead

With Docker and Docker Compose installed, configure `JWT_SECRET` and `GROQ_API_KEY` in `.env`, then run:

```bash
docker compose up --build -d
```
