# Iugale Workflow - Implementation Plan

## Phase 1: Project Initialization & Monorepo Setup
- [x] Initialize Git repository
- [x] Create folder structure (`apps/api`, `apps/web`)
- [x] Setup `docker-compose.yml` (PostgreSQL, Redis, LocalStack)
- [x] Initialize NestJS project in `apps/api`
- [x] Initialize Vite + React project in `apps/web`
- [x] Setup Shared Types/DTOs workspace (optional)

## Phase 2: Backend Core (NestJS)
- [x] **Config & Env**: Setup `ConfigModule` and `.env` validation
- [x] **Database**: Setup Prisma schema, migrations, and seed script
- [x] **Auth Module**:
    - [x] Login/Register endpoints
    - [x] JWT Strategy & Guards
    - [x] Organization/Tenant creation flow
- [ ] **RBAC**: Implement RolesGuard and Permissions logic
- [x] **Global Utils**: Logging, Exception Filters, Response Interceptors

## Phase 3: Frontend Foundation (React + Shadcn)
- [x] **Tailwind Setup**: Configure `tailwind.config.js` with Design Tokens (MD3)
- [x] **Component Library**:
    - [x] Install `shadcn/ui` base
    - [x] Customize primitives (Button, Input, Card) to match Material Design
    - [x] Implement `Sidebar` and `TopBar` layout shell
    - [ ] Implement `ThemeToggle`
- [x] **Auth Pages**: Login, Register, Forgot Password screens
- [ ] **Dashboard Shell**: Protect routes with AuthGuard

## Phase 4: Core Feature - Project Management
- [ ] **Backend**: CRUD for Projects, Tasks, Columns (Kanban)
- [ ] **Frontend**:
    - [ ] Project List View (Data Table)
    - [ ] Kanban Board (Drag & Drop)
    - [ ] Task Details Drawer
- [ ] **Realtime**: WebSocket events for task updates

## Phase 5: AI Engine Integration
- [ ] **Backend**:
    - [ ] `AiModule` setup (OpenAI integration)
    - [ ] Queue setup (BullMQ) for async locking
    - [ ] Endpoints for "Generate Steps" or "Summarize Task"
- [ ] **Frontend**:
    - [ ] AI Trigger UI (Command K or embedded button)
    - [ ] Streaming response handling (simulated or real)

## Phase 6: Polish & Security
- [ ] **Audit Logging**: Interceptors for all write actions
- [ ] **Rate Limiting**: Configure Throttler
- [ ] **Testing**: E2E tests for critical flows
- [ ] **UI Polish**: Micro-animations (Framer Motion)
