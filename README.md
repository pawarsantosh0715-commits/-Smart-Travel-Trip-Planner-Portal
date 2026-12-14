# Smart Travel & Trip Planner Portal

Project 1 of the 60-Day Full-Stack Web Internship Curriculum.

## Project Structure

```text
Smart Travel & Trip planner Portal/
├── client/          # React + Vite + Tailwind CSS + React Router frontend
├── server/          # Node.js + Express backend API
├── .gitignore
└── README.md
```

## Day 1: Repo Setup & Routing Architecture

- Initialized Git repository and project directory structure (`client/` and `server/`).
- Configured React + Tailwind CSS + `react-router-dom` client-side routing.
- Configured Express server with `/api/health` endpoint and CORS.

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Runs by default on `http://localhost:5000`.

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Runs by default on `http://localhost:5173`.
