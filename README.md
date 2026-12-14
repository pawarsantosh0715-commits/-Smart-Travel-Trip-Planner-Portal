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

## Day 1: Repo Setup & Routing Architecture

- Initialized Git repository and project directory structure (`frontend/` and `backend/`).
- Configured React + Tailwind CSS + `react-router-dom` client-side routing.
- Configured Express server with `/api/health` endpoint and CORS.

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
