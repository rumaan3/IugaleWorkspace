# Iugale Workflow

## Getting Started

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose

### 1. Start Infrastructure
```bash
docker-compose up -d
```
This starts PostgreSQL (5432), Redis (6379), and LocalStack (4566).

### 2. Run Backend (API)
```bash
cd apps/api
# Copy .env (already created)
npm install
npm run start:dev
```
API will run at http://localhost:3000

### 3. Run Frontend (Web)
```bash
cd apps/web
npm install
npm run dev
```
Web App will run at http://localhost:5173

## Project Structure
- `apps/api`: NestJS Backend (Modular Monolith)
- `apps/web`: React + Vite Frontend
- `docker-compose.yml`: Infrastructure
