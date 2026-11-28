# CareCircle Lite

**A shared family caregiving application for coordinating daily care tasks, tracking completion, and getting AI-powered assistance.**

CareCircle Lite helps family members coordinate care for a loved one through a shared daily task dashboard. Family members can create and assign care tasks, track overdue and completed activities, and ask an AI assistant questions about the day's care schedule.

## Features

### 1. Care recipient management
- Create and retrieve care recipients.
- Configure the recipient's timezone.
- Maintain care information for each recipient.

### 2. Family member management
- Register family members for a care recipient.
- List family members associated with a recipient.
- Enforce unique email addresses per recipient.

### 3. Care task management
- Create, list, retrieve, and update care tasks.
- Support medicine, appointment, and check-in task types.
- Assign tasks to family members.
- Mark tasks as completed.
- Record who completed a task and when.
- Validate that assigned and completing family members belong to the correct recipient.

### 4. Today dashboard
Tasks are grouped into:
- **Overdue:** Pending tasks whose due time has passed.
- **Due:** Pending tasks scheduled for today that are not overdue.
- **Done:** Tasks completed today, including tasks originally scheduled earlier.

The dashboard uses the care recipient's timezone when calculating daily boundaries.

### 5. AI caregiving assistant
- Ask questions about today's care tasks.
- Generate responses using the OpenAI API.
- Stream responses to the frontend using Server-Sent Events (SSE).
- Use the daily care dashboard as the assistant's context.
- Record questions, context, answers, and response latency in the database.
- Handle streaming errors and partial responses.

The assistant is designed to answer from supplied care-task context rather than inventing care information.

### 6. Responsive frontend
- Today dashboard
- Family members page
- AI assistant page
- Task creation and completion workflows
- Streaming assistant responses with Markdown rendering
- Responsive navigation for smaller screens

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| UI and routing | React Router, Lucide React |
| API communication | Axios, Fetch API |
| Backend | Python, FastAPI |
| Validation | Pydantic |
| ORM | SQLAlchemy |
| Database | PostgreSQL |
| Migrations | Alembic |
| AI integration | OpenAI Python SDK |
| Streaming | Server-Sent Events (SSE) |
| Testing | Pytest, FastAPI TestClient, HTTPX |
| Containers | Docker, Docker Compose |
| Web server | Nginx |

## Architecture

The application follows a frontend/backend/database architecture.

```text
                    Caregiver
                        |
                        v
              React + TypeScript
                 Frontend
                        |
                  HTTP / SSE
                        |
                        v
                 FastAPI Backend
                  /     |      \
                 /      |       \
                v       v        v
          Recipient  Task API  Assistant
             API       API        |
                                  |
                                  v
                              OpenAI API
                                  |
                                  v
                            SSE response
                                  |
                                  v
                            React UI

                 FastAPI Backend
                        |
                        v
                   PostgreSQL
                        |
                        v
                    Alembic
                   Migrations
```

See `docs/architecture.md` for more details.

## Project Structure

```text
carecircle-lite/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── Schemas/
│   │   └── services/
│   │
│   ├── migrations/
│   ├── tests/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── alembic.ini
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docs/
│   └── architecture.md
│
├── docker-compose.yml
├── .dockerignore
└── README.md
```

## Getting Started

### Prerequisites

- Docker Desktop
- Docker Compose
- An OpenAI API key for the AI assistant

### Environment configuration

Create a root `.env` file:

```env
POSTGRES_USER=carecircle
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=carecircle_db
```

Create `backend/.env`:

```env
APP_NAME=CareCircle Lite
APP_ENV=development
DATABASE_URL=postgresql+psycopg://postgres:your_password@localhost:5432/carecircle_db
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
```

For Docker Compose, the backend's `DATABASE_URL` is overridden with the PostgreSQL Compose service hostname. The local database URL above is for local development; use the actual local PostgreSQL credentials when running outside Docker.

Never commit `.env` files or API keys to GitHub.

### Run with Docker Compose

From the project root:

```bash
docker compose up --build -d
```

Check service status:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Stop the application:

```bash
docker compose down
```

The PostgreSQL data is stored in a named Docker volume and is preserved when containers are stopped and removed.

### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend health | http://localhost:8000/api/v1/health |
| API documentation | http://localhost:8000/docs |
| Alternative API documentation | http://localhost:8000/redoc |

## Local Development

### Backend

Open a terminal:

```bash
cd backend
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure `backend/.env` with your local PostgreSQL connection and OpenAI API key.

Apply migrations:

```bash
alembic upgrade head
```

Start FastAPI:

```bash
uvicorn app.main:app --reload
```

### Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Start Vite:

```bash
npm run dev
```

Build the frontend:

```bash
npm run build
```

## API Endpoints

Base URL: `http://localhost:8000/api/v1`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health check |
| POST | `/recipients` | Create a care recipient |
| GET | `/recipients/{recipient_id}` | Retrieve a recipient |
| POST | `/family-members` | Create a family member |
| GET | `/family-members?recipient_id=1` | List family members |
| POST | `/tasks` | Create a care task |
| GET | `/tasks?recipient_id=1` | List care tasks |
| GET | `/tasks/{task_id}` | Retrieve a care task |
| PATCH | `/tasks/{task_id}` | Update a care task |
| PATCH | `/tasks/{task_id}/complete` | Complete a care task |
| GET | `/tasks/today?recipient_id=1` | Retrieve today's dashboard |
| POST | `/assistant/ask` | Ask the streaming AI assistant |

Interactive API documentation is available at `/docs`.

## Database Models

The backend includes four main models:

- **CareRecipient:** The person receiving care and their timezone.
- **FamilyMember:** A family member associated with a care recipient.
- **CareTask:** A medicine, appointment, or check-in task, including assignment and completion information.
- **AIInteraction:** Stores assistant questions, context, answers, latency, and creation time.

Alembic manages database schema migrations.

## Automated Tests

The backend test suite contains 28 passing tests covering:

- Health checks
- Recipient creation and retrieval
- Family member creation and listing
- Validation and duplicate email handling
- Task creation, listing, retrieval, and updates
- Task completion and assignment validation
- Today dashboard grouping
- Assistant SSE streaming
- AI interaction logging
- Missing API key and streaming failure handling

Run all backend tests from the `backend` directory:

```bash
pytest -v
```

The AI streaming tests mock the OpenAI service, so they do not require real OpenAI API calls.

## Engineering Highlights

- Separated API routers, services, schemas, models, and database configuration.
- Used Pydantic validation for request and response contracts.
- Enforced recipient-level family member assignment rules.
- Used timezone-aware scheduling for the Today dashboard.
- Implemented streaming AI responses with SSE.
- Logged AI interaction context and latency.
- Used Alembic for database migrations.
- Used Docker Compose health checks and service dependencies.
- Used a persistent PostgreSQL Docker volume.

## Current Limitations

- The application does not currently implement user authentication or authorization.
- The frontend uses a configured recipient and family member ID for its current workflows.
- The AI assistant requires a valid OpenAI API key and API access.
- The application is intended as an assessment project, not a production-ready medical system.

## Future Improvements

- User authentication and role-based access control.
- Multiple care-recipient support in the frontend.
- Notifications and reminders for upcoming tasks.
- Voice input for caregivers.
- Improved audit history and concurrent task updates.
- Deployment to a cloud platform.

## Project Status

| Milestone | Status |
|---|---|
| Backend foundation and database | Complete |
| REST APIs | Complete |
| Today dashboard | Complete |
| Streaming AI assistant | Complete |
| React frontend | Complete |
| Automated backend tests | 28 passing |
| Docker Compose setup | Running and verified |
| Documentation | In progress |
| GitHub submission | Pending |
| Demonstration video | Pending |

## Author

Add your name, GitHub profile, and contact details here.

## License

Add the license selected for this repository before public release.