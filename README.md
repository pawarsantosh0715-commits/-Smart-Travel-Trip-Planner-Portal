# Smart Travel & Trip Planner Portal

Project 1 of the 60-Day Full-Stack Web Internship Curriculum.

## Project Structure

```text
Smart Travel & Trip planner Portal/
├── frontend/        # React + Vite + Tailwind CSS + React Router frontend
├── backend/         # Node.js + Express backend API & schema.sql
├── .gitignore
└── README.md
```

## Internship Logbook (Day 1–10)

See [LOGBOOK.md](./LOGBOOK.md) for the complete Day 1–10 daily engineering logbook.

## Day 10: Live DB Migration, Backup & API Verification

```bash
cd backend
npm run db:backup        # Export live MongoDB Atlas snapshot to backend/backups/<timestamp>/
npm run db:migrate:seed  # Sync Mongoose schema indexes & upsert catalog on live Atlas DB
npm run api:verify       # Verify live API reads & writes against Atlas
```

Postman collection & environment for live API testing:
- `backend/postman/Smart_Travel_Portal_Day10.postman_collection.json`
- `backend/postman/Smart_Travel_Live.postman_environment.json`

## Local Setup

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Runs by default on `http://localhost:5000`.

### 2. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs by default on `http://localhost:5173`.
