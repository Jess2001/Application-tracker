NAME: JECINTA WANGUI
EMAIL:jecintawangui2001@gmail.com


# Workflow Tracker

A mini application workflow tracker built with **Django + Django Ninja** (backend) and **React + Vite** (frontend).I have also attacched sccreenshots of the UI 

---

## Workflow

```
Draft → Submitted → Under Review → Approved
                                 → Rejected
                                 → Need More Information → (edit) → Submitted → …
```

---

## Project Structure

```
workflow-tracker/
├── backend/
│   ├── config/           # Django project settings, urls, wsgi
│   ├── applications/     # App model, API endpoints, admin
│   ├── manage.py
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api/          # API client (fetch wrapper)
    │   ├── components/   # Shared UI components
    │   ├── pages/        # ApplicationList, ApplicationForm, ApplicationDetail
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    └── vite.config.js
```

---

## Running the Backend

### 1. Set up a virtual environment

```bash
cd backend
python3 -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Run migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 3. (Optional) Create a superuser for Django Admin

```bash
python manage.py createsuperuser
```

### 4. Start the dev server

```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`.

**Interactive API docs (Swagger UI):** `http://localhost:8000/api/docs`

---

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

The Vite dev server is configured to proxy `/api` requests to `http://localhost:8000`, so no CORS issues during development.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/applications` | Create a draft application |
| `GET` | `/api/applications` | List all applications (supports `?status=` filter) |
| `GET` | `/api/applications/{id}` | Get application details |
| `PATCH` | `/api/applications/{id}` | Update a Draft or NMI application |
| `POST` | `/api/applications/{id}/submit` | Submit a Draft or NMI application |
| `POST` | `/api/applications/{id}/start-review` | Move Submitted → Under Review |
| `POST` | `/api/applications/{id}/decide` | Record reviewer decision |
| `GET` | `/api/reference/application-types` | List valid application types |
| `GET` | `/api/reference/statuses` | List valid statuses |

The `decide` endpoint accepts:
```json
{ "decision": "Approved", "comment": "Optional note" }
```
A `comment` is **required** for `Rejected` and `Need More Information` decisions.

---

## Workflow Rules

| Current Status | Allowed Transitions |
|----------------|---------------------|
| Draft | Edit, Submit |
| Submitted | Start Review |
| Under Review | Approve, Reject, Need More Information |
| Need More Information | Edit, Submit |
| Approved | — (terminal) |
| Rejected | — (terminal) |

All rules are enforced at the model layer (`Application.submit()`, `.start_review()`, `.record_decision()`), so they apply regardless of how the API is called.

---

## Assumptions

- **No authentication** — the assignment focuses on workflow logic and structure, not auth. In production, you'd add Django REST Framework token auth or JWT, with role separation between applicants and reviewers.
- **SQLite** is used for simplicity. Swap to PostgreSQL by changing `DATABASES` in `config/settings.py`.
- **Tracking numbers** are auto-generated (`APP-XXXXXXXX`) on creation and cannot be changed.
- The `submitted_at` timestamp is set on the most recent submission (not the first), so resubmission after "Need More Information" updates it.
- Both `Draft` and `Need More Information` applications go to `Submitted` via the same `/submit` endpoint, keeping the API surface minimal.

---

## What I Would Improve With More Time

1. **Authentication & authorisation** — separate applicant and reviewer roles; applicants only see their own applications.
2. **Pagination** — the list endpoint currently returns all records; add limit/offset or cursor pagination.
3. **Audit log** — a `StatusHistory` model recording every status transition, who made it, and when.
4. **Email notifications** — send applicants an email when their status changes.
5. **Testing** — unit tests for all workflow state machine transitions, and API integration tests using Django's test client.
6. **Frontend error boundaries** — graceful fallback UI if a page crashes.
7. **Optimistic UI updates** — update state immediately on action, roll back on error.
8. **Docker Compose** — containerise both services for one-command startup.
9. **Production settings** — environment-variable-driven config, whitenoise for static files, gunicorn.


SEE SCREENSHOTS BELOW

<img width="1680" height="1050" alt="Screenshot 2026-05-22 at 13 41 41" src="https://github.com/user-attachments/assets/f41356a7-94ca-45f6-93a5-0377d5924c25" />
<img width="1680" height="1050" alt="Screenshot 2026-05-22 at 13 41 13" src="https://github.com/user-attachments/assets/daa928a8-98f0-4de5-9fbf-27f8de65f9c2" />
<img width="1680" height="1050" alt="Screenshot 2026-05-22 at 13 41 06" src="https://github.com/user-attachments/assets/328c2bc5-3557-4689-96f4-d23da1ce572a" />

