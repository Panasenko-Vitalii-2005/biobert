## 🧱 Project Architecture

This project is built using **NestJS**, a progressive Node.js framework for building efficient and scalable server-side applications. It follows a **modular monolith** architecture where functionality is organized into self-contained modules.

### 🔧 Core Principles

- **Modular Structure**: Each domain-specific feature (e.g., authentication, model communication) is encapsulated within its own module. A module typically contains:
  - Controller: Defines routes.
  - Service: Implements business logic.
  - Gateway (if applicable): Handles WebSocket communication.
  - Module: Declares and wires the components together.
  - Models are workers that pulls their tasks from queue and send result to backend.

- **Dependency Injection**: Services and other providers are injected via NestJS’s powerful DI system, ensuring loose coupling and easier testing.

- **Centralized Configuration**: `@nestjs/config` is used to manage environment variables via a `.env` file.

---

### 📦 Module Overview

#### `auth/`
- Handles Google OAuth2 login and JWT-based authentication.
- Uses `AuthGuard` (based on `@nestjs/passport`) to protect routes and WebSocket connections.
- Contains:
  - `AuthService`: Issues and verifies JWTs.
  - `JwtStrategy`: Defines JWT validation logic.
  - `GoogleStrategy`: Defines Google token validation logic.
  - `JwtAuthGuard`: Guard to secure routes.
  - `AuthController`: Endpoint for Google login (TODO: Password login).

#### `question/`
- Handle CRUD operations of question.
- Store data in Redis queue and receives predictions from machine learning models via HTTP POST requests on `/questions/answer` route and sends it to client via WebSocket `answer` event.
- Contains:
  - `QuestionSerice`: CRUD logic and push to the Queue logic.
  - `QuestionGateway`: WebSocket gateway to handle real-time question creation requests.
  - `QuestionController`: REST API to handle real-time question requests.
  - `AnswerService`: Logic to collect answers from LM's and send it back to client.
  - `AnswerController`: REST API to handle answer requests from LM's.

#### `question/`
- Handle CRUD operations of user.
- Create and verificate new user or login existing.
- Contains:
  - `UserSerice`: CRUD logic.
  - `UserController`: REST API to handle real-time user requests.

#### `common/`
- Contains reusable utilities like:
  - Interfaces, filters, constants, and helpers.

---

### 🧪 Testing

- Tests are written using **Jest**.
- Defined inside each module with `.spec.ts` ending.
- Supports unit testing for services, controllers, and gateways.

---

### 🚀 Execution Flow

1. User authenticates via Google → receives JWT.
2. JWT is attached to protected requests (REST or WebSocket).
3. `JwtAuthGuard` validates JWT and attaches user info.
4. Authenticated user sends a request (WebSocket) and wait for answer or receive an id of question.
5. The request question is pushed to redis queue (`gpt_queue` and `bert_queue`).
6. Answer from respective workers then will be received on `/questions/answer` route and collected and stored to DB in AnswerService.
7. Result is pushed to client via WebSocket with `answer` event.

---

### 🧰 Technologies Used

- **NestJS** – Backend framework
- **Socket.IO** – WebSocket support
- **Passport + JWT** – Authentication
- **Jest** – Testing
- **Docker + Docker Compose** – Containerization
- **.env** – Configuration

This architecture provides a clean separation of concerns, strong typing (via TypeScript), and easy extensibility for new features like logging, rate limiting, additional models, etc.
