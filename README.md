# Kheti

Monorepo with three main parts:

- `backend/` - Node.js API server
- `kheti-web/` - Vite + React frontend
- `ml_api/` - Python ML API

## Prerequisites

- Node.js 18+ and npm
- Python 3.10+ and pip
- (Optional) PostgreSQL if you are using the Prisma database locally

## Quick Start

Open three terminals and run each service.

### Backend

```bash
cd backend
npm install
npm run dev
```

If your backend needs environment variables, create `backend/.env` based on the values expected by your config (database URL, JWT secret, email config, etc.).

### Frontend

```bash
cd kheti-web
npm install
npm run dev
```

By default Vite serves on http://localhost:5173.

### ML API

```bash
cd ml_api
python -m venv .venv
./.venv/Scripts/Activate.ps1
pip install -r requirements.txt
python main.py
```

If you prefer not to use a virtual environment, you can skip the venv steps.

## Common Scripts

### Backend

- `npm run dev` - start the API in development mode
- `npm test` - run backend tests

### Frontend

- `npm run dev` - start the frontend
- `npm run build` - production build
- `npm run preview` - preview production build

## Project Structure

```
backend/     Node.js API + Prisma
kheti-web/   React frontend (Vite)
ml_api/      Python ML API
ML_models/   Training assets and scripts
```

## Notes

- Update ports and URLs in your frontend config if your backend or ML API run on non-default ports.
- Prisma migrations and seeds are in `backend/prisma/`.
"# Kheti" 
