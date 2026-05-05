# TaskTrack

Team Task Manager full-stack app with role-based access control.

## Backend

Location: `backend`

Features:
- JWT authentication (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`)
- Projects API with admin and member access
- Task management with creation, assignment, status updates, and overdue tracking
- Team member management per project
- Dashboard endpoint for assigned task stats
- Validation via `express-validator`

## Frontend

Location: `frontend`

- Single-page static app served by backend
- Login / register flows
- Project creation and list view
- Project task and team management
- Dashboard with task counts and overdue tracking

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL credentials.
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Run database migrations:
   ```bash
   npm run migrate
   ```
4. Start the backend server:
   ```bash
   npm start
   ```
5. Open `http://localhost:5000` in your browser.

## Notes

- The backend serves the static frontend from `../frontend`.
- To deploy on Railway, point the service to `backend/index.js` and set environment variables from `.env.example`.
