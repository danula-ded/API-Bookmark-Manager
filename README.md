# API Bookmark Manager (Express + MongoDB)

Express API for bookmarks with metadata parsing, tagging, search, and URL shortener.

## Run with Docker

1. Copy env and adjust if needed:
   - `cp .env.example .env`
2. Start stack (API + MongoDB + Mongo Express UI):
   - `docker compose up --build`
3. Services:
   - API: http://localhost:4000
   - Health: http://localhost:4000/api/health
   - Swagger UI: http://localhost:4000/api/docs
   - Mongo Express (UI): http://localhost:8081

## Environment

See `.env.example` for all variables. Key ones:

- `PORT` (default 4000)
- `MONGODB_URI` (use `mongodb://mongo:27017/bookmark_api` in Docker)
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CORS_ORIGIN`

## Scripts

- `npm run dev` – local dev (requires local MongoDB and `.env`)
- `npm start` – run API

## Notes

- Entry point is `app.js`.
- Swagger served at `/api/docs`.
