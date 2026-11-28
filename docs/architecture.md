# CareCircle Lite — System Architecture

## 1. Architecture Overview

CareCircle Lite uses a layered frontend/backend architecture with PostgreSQL as its persistent data store.

The React frontend communicates with FastAPI through REST APIs. The AI assistant uses a streaming endpoint that sends generated response chunks to the frontend using Server-Sent Events (SSE).

Docker Compose orchestrates the frontend, backend, and PostgreSQL services.

## 2. High-Level System Architecture

```mermaid
flowchart TD
    U[Caregiver] --> FE[React + TypeScript Frontend]
    FE --> API[FastAPI Application]

    API --> R[Recipient Router]
    API --> F[Family Router]
    API --> T[Task Router]
    API --> A[Assistant Router]

    R --> S[Service Layer]
    F --> S
    T --> S
    A --> AS[Assistant Service]

    S --> DB[(PostgreSQL)]
    AS --> DB
    AS --> LLM[OpenAI API]

    LLM --> SSE[SSE Token Stream]
    SSE --> FE

    M[Alembic Migrations] --> DB
```

## 3. Frontend Architecture

**Technology:** React, TypeScript, Vite, Tailwind CSS.

The frontend is organized by application responsibility:

- `components/layout`: Shared layout and navigation.
- `components/dashboard`: Today dashboard components.
- `components/tasks`: Task-related UI components.
- `components/assistant`: AI assistant UI and message rendering.
- `pages`: Today, Family, and Assistant pages.
- `services`: API communication and application service functions.
- `types`: TypeScript interfaces and domain types.

### Frontend responsibilities

1. Display the daily caregiving dashboard.
2. Create and update care tasks through the API.
3. Display family members.
4. Send assistant questions.
5. Read and parse SSE events.
6. Render streamed assistant messages, including Markdown.

The frontend API base URL is configured through `VITE_API_BASE_URL`.

## 4. Backend Architecture

**Technology:** Python, FastAPI, Pydantic, SQLAlchemy.

The backend follows a layered structure.

### Routers

Routers define HTTP endpoints, validate incoming requests through schemas, and call service functions.

Implemented routers:

- Recipient router
- Family member router
- Task router
- Assistant router

### Schemas

Pydantic schemas define request validation and response serialization.

Examples include:

- Recipient creation and response schemas.
- Family member creation and response schemas.
- Task creation, update, completion, and response schemas.
- Today dashboard response schema.
- Assistant question request schema.

### Services

Business logic is separated from HTTP route definitions.

Examples:

- Recipient service manages recipient retrieval and creation.
- Task service manages task CRUD, assignment validation, and completion.
- Dashboard service calculates daily task groups using the recipient's timezone.
- Assistant service builds the care-task context for the AI assistant.
- LLM service communicates with the OpenAI API and yields generated text chunks.

### Database layer

SQLAlchemy manages database connections and ORM operations.

A shared declarative Base is used by the application models and Alembic metadata.

## 5. Database Design

The application uses PostgreSQL.

### CareRecipient

Represents the person receiving care.

Important fields:

- `id`
- `name`
- `timezone`
- `created_at`

### FamilyMember

Represents a family member associated with a recipient.

Important fields:

- `id`
- `care_recipient_id`
- `name`
- `email`
- `created_at`

The recipient and email combination is unique.

### CareTask

Represents a caregiving activity.

Important fields:

- `id`
- `care_recipient_id`
- `assigned_to_id`
- `completed_by_id`
- `title`
- `description`
- `task_type`
- `due_at`
- `status`
- `completed_at`
- `created_at`
- `updated_at`

Supported task types:

- `medicine`
- `appointment`
- `check_in`

Supported statuses:

- `pending`
- `completed`

### AIInteraction

Stores AI assistant interaction information.

Important fields:

- `id`
- `care_recipient_id`
- `question`
- `context`
- `answer`
- `latency_ms`
- `created_at`

### Relationships

- A care recipient can have multiple family members.
- A care recipient can have multiple care tasks.
- A family member can be assigned multiple tasks.
- A family member can complete multiple tasks.
- A care recipient can have multiple AI interaction records.

Alembic manages schema changes through versioned migrations.

## 6. Today Dashboard Logic

The dashboard groups tasks into overdue, due, and done.

The calculation uses the care recipient's configured timezone.

### Processing steps

1. Retrieve the care recipient.
2. Load the configured timezone.
3. Calculate the current local date.
4. Calculate local midnight and the next day's midnight.
5. Convert the daily boundaries to UTC.
6. Query relevant pending and completed tasks.
7. Group pending tasks into overdue or due.
8. Group completed tasks into done.
9. Return the dashboard response.

This approach ensures that daily task grouping follows the care recipient's timezone instead of assuming every user shares the same timezone.

## 7. AI Assistant Architecture

The assistant uses OpenAI's Chat Completions streaming API.

### Request flow

1. The caregiver submits a question with a recipient ID.
2. The assistant endpoint checks that the OpenAI API key is configured.
3. The assistant service retrieves today's care dashboard.
4. The dashboard tasks are serialized into JSON context.
5. The LLM service sends the question and context to OpenAI.
6. OpenAI generates a streaming response.
7. FastAPI forwards generated chunks through SSE.
8. The frontend reads and displays each token.
9. The backend records the question, context, answer, and latency in `AIInteraction`.
10. The endpoint sends a final `done` event.

### SSE event format

Token event:

```text
event: token
data: {"content":"You have one task due today."}
```

Completion event:

```text
event: done
data: {"latency_ms":1200}
```

Error event:

```text
event: error
data: {"message":"The assistant could not generate a response."}
```

The frontend consumes the response as a stream rather than waiting for the entire generated answer.

### Context and safety

The assistant is instructed to:

- Use only the supplied care-task context.
- Distinguish overdue, pending, and completed tasks.
- Mention family member names when available.
- Avoid inventing tasks, names, timestamps, or statuses.
- Avoid medical diagnoses and medication changes.

## 8. Docker Compose Architecture

Docker Compose manages three services.

### PostgreSQL

- Uses the PostgreSQL 16 Alpine image.
- Stores data in a named Docker volume.
- Uses a health check based on `pg_isready`.

### FastAPI backend

- Built from `backend/Dockerfile`.
- Installs Python dependencies.
- Receives runtime configuration through environment variables.
- Waits for PostgreSQL health.
- Runs `alembic upgrade head` before Uvicorn starts.
- Exposes port `8000`.

### React frontend

- Built in a Node.js build stage.
- Served through Nginx.
- Exposes port `5173` on the host.
- Uses `http://localhost:8000/api/v1` for browser API requests.

### Internal networking

The backend connects to PostgreSQL through the Compose service name:

`postgres:5432`

The browser connects to the backend through the host-published address:

`localhost:8000`

The distinction is important because the browser cannot resolve internal Docker service names.

## 9. Testing Architecture

The backend uses Pytest and FastAPI TestClient.

The tests use an isolated SQLite test database with dependency overrides, rather than modifying the development PostgreSQL database.

The test suite covers:

- Health endpoint.
- Recipient APIs.
- Family member APIs.
- Task APIs.
- Today dashboard.
- Assistant streaming and interaction logging.
- Validation and error handling.

The OpenAI streaming function is mocked in assistant tests so that automated tests do not require real API calls.

## 10. Engineering Decisions

### Why FastAPI?

FastAPI provides request validation, API documentation, dependency injection, and a straightforward way to implement streaming responses.

### Why SQLAlchemy?

SQLAlchemy provides ORM-based database access and relationship management.

### Why PostgreSQL?

PostgreSQL provides relational data integrity and persistent storage for recipients, family members, tasks, and AI interactions.

### Why SSE?

The assistant generates text incrementally. SSE provides a simple one-way server-to-client streaming mechanism over HTTP.

### Why Docker Compose?

Docker Compose makes the application reproducible by running the frontend, backend, and database with a single command.

### Why Alembic?

Alembic tracks database schema changes through versioned migrations, allowing the schema to be updated consistently across environments.

## 11. Current Scope and Future Improvements

Current implementation:

- Care recipient management.
- Family member management.
- Care task CRUD and completion.
- Timezone-aware Today dashboard.
- OpenAI streaming assistant.
- AI interaction logging.
- Docker Compose startup.
- Automated backend tests.

Potential future improvements:

- Authentication and authorization.
- Role-based access control.
- Multi-recipient frontend selection.
- Notifications and reminders.
- Voice input.
- Improved audit history.
- Cloud deployment and monitoring.