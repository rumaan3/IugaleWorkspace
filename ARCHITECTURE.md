# Iugale Workflow - Technical Architecture

## 1. High-Level Architecture Overview

Iugale Workflow is designed as a **Modular Monolith** that is "Microservice-Ready". This ensures rapid development initially while allowing individual modules (like the AI Engine or Billing) to be extracted into separate services as the platform scales to 10,000+ users.

### System Diagram (Textual)

```mermaid
graph TD
    Client[Client App\n(React + Typescript + Shadcn/UI)]
    
    subgraph "Infrastructure Layer"
        LB[Load Balancer / API Gateway]
    end
    
    subgraph "Application Layer (NestJS Modular Monolith)"
        API[Core API Server]
        Auth[Auth Module]
        Rbac[RBAC Guard]
        
        subgraph "Business Domains"
            Tenant[Tenant/Org Manager]
            Proj[Project & Task Engine]
            HR[HR & Employee Mgmt]
            Fin[Finance & Billing]
        end
        
        subgraph "AI Layer"
            AIEngine[AI Orchestrator]
            PromptMgr[Prompt Manager]
            Context[RAG / Context Window]
        end
        
        subgraph "Async & Realtime"
            Queue[Job Queue Producer]
            WS[WebSocket Gateway]
        end
    end
    
    subgraph "Data & Storage Layer"
        DB[(PostgreSQL Primary)]
        Redis[(Redis Cache & Queue)]
        S3[S3 Object Storage]
    end
    
    subgraph "External Services"
        LLM[LLM Providers\nOpenAI / Anthropic / Local models]
        Stripe[Payment Gateway]
    end

    Client -->|HTTPS/WSS| LB
    LB --> API
    API --> Auth
    Auth --> Rbac
    Rbac --> Tenant & Proj & HR & Fin
    
    Tenant & Proj & HR & Fin --> DB
    
    %% AI Flow
    Proj -->|Request Gen| AIEngine
    AIEngine -->|Prompt| LLM
    AIEngine -->|Context| Context
    
    %% Async Flow
    AIEngine -->|Job| Queue
    Queue --> Redis
    Redis -->|Process| AIEngine
    
    %% Realtime
    Queue -->|Notification| WS
    WS --> Client
```

---

## 2. Database Schema Overview (Prisma implementation plan)

The database focuses on **Multi-tenancy via `tenant_id` segregation**. Every core entity must belong to a Tenant.

Core models:

- **Tenant**: Represents an Agency/Organization.
  - `id`, `name`, `slug`, `subscription_tier`, `settings (JSON)`
- **User**: Global users who can belong to tenants.
  - `id`, `email`, `password_hash (Argon2)`, `avatar_url`, `is_super_admin`
- **TenantUser**: Join table for Users <-> Tenants with Roles.
  - `tenant_id`, `user_id`, `role` (Enum or FK to CustomRoles)
- **Role & Permission**:
  - `id`, `tenant_id`, `name`, `permissions (JSON array of strings)`
- **Project**: Workspaces for agency work.
  - `id`, `tenant_id`, `client_id`, `status`
- **Task**: Granular units of work.
  - `id`, `project_id`, `assignee_id`, `ai_generated_confidence`
- **AuditLog**: Security and compliance.
  - `id`, `tenant_id`, `actor_id`, `action`, `entity_type`, `entity_id`, `metadata (JSON)`

---

## 3. Auth & RBAC Model

We will use a **hybrid RBAC** approach.
- **Authentication**: JWT (Access Token 15min, Refresh Token 7 days).
- **Strategy**: 
  - `Super Admin`: Platform owner (you).
  - `Agency Owner`: Tenant creator.
  - `Manager`, `Employee`, `HR`, `Finance`: Standard internal roles.
  - `Client`: Restricted access (view-only or comment-only on specific projects).

**Implementation Details:**
- **Guards**: NestJS `JwtAuthGuard` + `RolesGuard`.
- **Decorators**: `@Roles('MANAGER', 'ADMIN')` or `@Permissions('project:create')`.
- **Multi-tenancy**: The JWT payload will contain the `current_tenant_id`. All DB queries automatically filter by this `tenant_id` (using Prisma Middleware or Service-layer logic).

---

## 4. API Module Breakdown (NestJS)

The backend will be structured into domain-driven modules:

1.  **CoreModule**: Global utilities, config, logging, exception filters.
2.  **AuthModule**: Login, register, password reset, 2FA, JWT strategy.
3.  **IamModule**: User management, Invite system, RBAC role definitions.
4.  **TenantModule**: Agency settings, subscription management (Stripe).
5.  **ProjectModule**: Projects, Tasks, Kanban logic.
6.  **AiModule**:
    - `AiService`: Interface for LLMs.
    - `PromptService`: Managing dynamic prompts.
    - `ContextService`: RAG implementation (optional future).
7.  **CommunicationModule**: Chat system, Email integration.
8.  **FileModule**: S3 uploads/downloads with signed URLs.
9.  **EventsModule**: WebSockets (Socket.io) for real-time updates.
10. **QueueModule**: BullMQ implementation for background jobs.

---

## 5. Folder Structure Recommendation

We will use a Monorepo-style structure for clean separation.

```
/
├── apps
│   ├── api                 # NestJS Application
│   │   ├── src
│   │   │   ├── common      # Guards, Decorators, Filters
│   │   │   ├── config      # Environment config
│   │   │   ├── database    # Prisma service
│   │   │   ├── modules     # Feature modules (Auth, User, AI...)
│   │   │   └── main.ts     # Entry point
│   │   ├── test
│   │   └── package.json
│   │
│   └── web                 # React + Vite + TypeScript
│       ├── src
│       │   ├── components  # Shadcn/UI + Shared components
│       │   ├── features    # Feature-based folders (Auth, Dashboard)
│       │   ├── hooks       # Custom hooks
│       │   ├── lib         # Utils, API client (Axios/React Query)
│       │   ├── layouts     # DashboardLayout, AuthLayout
│       │   └── pages       # Route definitions
│       └── package.json
│
├── packages                # Shared libraries (optional)
│   └── types               # Shared TypeScript interfaces/DTOs
│
├── docker-compose.yml      # DB, Redis, LocalStack (S3)
└── README.md
```

---

## 6. Scaling & Security Considerations

### Scalability (10,000+ Users)
- **Stateless Backend**: The NestJS API is stateless; JWT handles auth state. Can horizontally scale behind a load balancer.
- **Database Read Replicas**: Separate Read/Write connections in Prisma for heavy reporting/analytics.
- **Caching**: Extensive use of Redis for:
  - Session/Refresh tokens.
  - API response caching (e.g., dashboard stats).
  - Rate limiting counters.
- **Async Processing**: Heavy AI tasks (image generation, long text analysis) are offloaded to **BullMQ** so the HTTP request doesn't time out.

### Enterprise-Grade Security
1.  **Data Isolation**: Every Prisma query *must* include `where: { tenantId: user.tenantId }`.
2.  **Input Validation**: `class-validator` and `class-transformer` on all DTOs.
3.  **Rate Limiting**: `ThrottlerModule` in NestJS to prevent abuse.
4.  **Secrets Management**: Use `.env` file validation on startup (fail fast if keys are missing).
5.  **Audit Logging**: Middleware that intercepts mutating actions (POST, PATCH, DELETE) and records them in `AuditLog`.
6.  **Headers**: Helmet.js for secure HTTP headers.
