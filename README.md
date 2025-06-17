# 🤖 BiOBERT-LLM-Backend

Backend for the BioBERT-LLM project.

After authentication, users can query BioBERT-based language models for classification or generation tasks via REST or WebSocket. 

The backend coordinates requests, queues them via Redis, and model-specific containers consumes them and return to backend via `/questions/answer` endpoint.

## 🚀 Technology Stack

- **Nest.js** — modular backend framework
- **WebSocket (Socket.IO)** — for real-time updates
- **Passport.js + Google OAuth 2.0** — for authentication
- **JWT** — for session validation
- **Swagger** — for documenting the API
- **Redis** — used both as a **cache layer** and **message broker**
- **PostgreSQL** — persistent storage for users and questions
- **Kubernetes + KEDA** — scalable deployment and autoscaling model pods based on queue length
- **Docker** — containerization of backend and model workers
- **Flask** — lightweight runtime wrapper for running large language models

## 📁 Project Structure

```bash
.
├── benchmark/             # Scripts for testing model performance
├── model/                 # ML models (classification/generation) in isolated Docker containers
├── src/                   # NestJS application code
│   ├── auth/              # Google OAuth 2.0 and JWT auth
│   ├── question/          # Question CRUD and Redis queue sender
│   ├── common/            # Shared utilities, filters, pipes, etc.
│   ├── socket/            # WebSocket gateway (Socket.IO)
│   ├── routes/            # REST API endpoints
│   ├── user/              # User registration and lookup
│   ├── mail/              # SMTP-based email confirmation module
│   ├── redis/             # Redis caching and proxy logic
│   └── main.ts            # App bootstrap
├── test/                  # Unit and integration tests with Jest
├── docker-compose.yml     # Local development stack
├── Dockerfile             # Backend build image
├── .env                   # Environment variable config
├── docs/                  # Internal documentation and deployment guides
```
## 📄 Documentation Overview

- [🚀 Launch Guide](./docs/launch.md)
- [🧩 Adding New Models](./docs/adding-models.md)
- [📡 API Usage (REST & WebSocket)](./docs/api-usage.md)
- [📊 Benchmarking and Results](./docs/benchmark.md)
- [🧱 Project Architecture](./docs/architecture.md)

## 🔧 Key Features

- Redis-powered task queues (`bert_queue`, `gpt_queue`)
- Asynchronous LLM execution decoupled from request lifecycle
- Auto-scaling via KEDA based on Redis queue length
- Google Sign-In with JWT session flow
- Email confirmation via SMTP (e.g., Gmail)
- WebSocket events for live question status updates
