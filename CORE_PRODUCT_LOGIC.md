# Iugale Workflow - Core Product Logic & Module Design

This document defines the detailed logic, database schema, and API structure for the 10 core modules of Iugale Workflow.

## Global Standards
- **RBAC**: All endpoints checks `CurrentTenant` + `UserRole` + `Permission`.
- **Audit**: All WRITE operations trigger an `AuditLog` entry.
- **Privacy**: Clients consume a separate API subset or filtered responses.

---

## Module 1: Authentication & Security
### Database Schema
```prisma
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  passwordHash  String
  mfaEnabled    Boolean   @default(false)
  mfaSecret     String?   // Encrypted
  refreshToken  String?   // Hashed
  
  // Relations
  tenantUsers   TenantUser[]
}

model TenantUser {
  id        String   @id @default(uuid())
  tenantId  String
  userId    String
  role      Role     // Enum: OWNER, ADMIN, MANAGER, EMPLOYEE, HR, FINANCE, CLIENT
  status    String   // ACTIVE, INVITED, ALUMNI
}
```

### API Endpoints
- `POST /auth/login`: Returns Validated User + Access Token + Refresh Token (HttpOnly).
- `POST /auth/refresh`: Rotates tokens.
- `POST /auth/mfa/setup` & `POST /auth/mfa/verify`: TOTP MFA.
- `POST /auth/invite`: Admin invites user to Tenant (sends email).

### UI Screens
- Login / Register / Forgot Password
- MFA Setup / Verification
- Accept Invite Screen

---

## Module 2: Dashboard (Role-Based)
### Logic
- **Widgets System**: JSON config per user preference stored in `UserPreference`.
- **Data Source**: Aggregated stats from other modules.

### UI Screens
- **Super Admin**: Revenue, Agency Health, Active Projects Count.
- **Manager**: Team Workload, Project Status, Overdue Tasks.
- **Employee**: My Tasks (Due Today), My Leave Balance, Timer.
- **Client**: Project Progress, Pending Approvals, Invoices.

---

## Module 3: Employee Management (HRMS Lite)
### Database Schema
```prisma
model EmployeeProfile {
  id          String   @id @default(uuid())
  userId      String   @unique // Links to User/TenantUser
  designation String
  department  String
  reportingTo String?  // Manager ID
  skills      String[] // ["React", "NodeJS"] - Taxonomy
  
  // Leave Logic
  clBalance   Float    @default(6) // Casual Leave (Resets Yearly)
  elBalance   Float    @default(0) // Earned Leave (Carries Forward)
}

model LeaveRequest {
  id        String   @id @default(uuid())
  employeeId String
  type      LeaveType // CL, EL, SICK, UNPAID
  fromDate  DateTime
  toDate    DateTime
  status    LeaveStatus // PENDING, APPROVED, REJECTED
  reason    String
}
```

### Business Rules
1.  **Skills**: Tag-based system. Any manager can add a new skill tag (folksonomy).
2.  **Leave Carry Forward**: Cron job runs on Dec 31st 23:59.
    -   `CL` -> Resets to 0.
    -   `EL` -> Adds to existing balance (capped at e.g., 45).
3.  **Adjustments**: Only `SUPER_ADMIN` or `HR` can manually edit balances (Audit Logged).

### UI Screens
- Employee Directory (Grid/List).
- User Profile (Edit Skills, View hierarchy).
- Leave Dashboard (Apply, Approve, History).

---

## Module 4: Client Management & Portal
### Database Schema
```prisma
model ClientProfile {
  id          String   @id @default(uuid())
  tenantId    String
  companyName String
  industry    String
  website     String
  
  // Primary Contact
  primaryContactName  String
  primaryContactEmail String
}
```

### Logic
- **Isolation**: Clients are `Users` with role `CLIENT`.
- **Portal View**: A restricted dashboard. They only see Projects where `clientId` matches their ID.
- **Internal Notes**: Need a `visibility: 'INTERNAL' | 'PUBLIC'` flag on comments/updates.

### UI Screens
- Internal: Client List, Client Details, CRM Notes.
- Portal: "My Projects", "Approvals", "Files".

---

## Module 5: Project Management
### Database Schema
```prisma
model Project {
  id          String   @id @default(uuid())
  tenantId    String
  clientId    String?
  name        String
  status      String   // ACTIVE, ARCHIVED, ON_HOLD
  category    String   // "Web Dev", "Marketing", "SEO"
  
  // Features
  brandKit    Json?    // { colors: [], fonts: [], logos: [] }
  credentials Credential[]
}

model Credential {
  id           String @id @default(uuid())
  projectId    String
  serviceName  String
  username     String
  encryptedPwd String // AES-256
  iv           String // Initialization Vector
}
```

### Business Rules
- **Credentials**: Decryption happens on the server only when requested by authorized User (Manager/Employee assigned to project). NEVER sent in bulk.
- **Activity Log**: Every update triggers a `ProjectActivity` entry (Immutable).

### UI Screens
- Project List (Filter by Active/Inactive, Client).
- Project Dashboard (Overview, Brand Kit, Vault).
- Vault Modal (Click-to-reveal password with distinct audit log).

---

## Module 6: Task Management
### Database Schema
```prisma
model Task {
  id          String   @id @default(uuid())
  projectId   String
  title       String
  description String?  // Rich Text
  status      String   // "TODO", "IN_PROGRESS", "REVIEW", "DONE"
  priority    String   // LOW, MEDIUM, HIGH, URGENT
  
  assigneeId  String?  // Nullable = Unassigned Queue
  dueDate     DateTime?
  
  // Relations
  timeEntries TimeEntry[]
}
```

### Logic
- **Kanban**: Columns are defined by `status`. Drag-and-drop updates status.
- **Unassigned Queue**: Tasks with `assigneeId: null`. Managers pick from here.
- **Leave-Aware Assignment**: If `assignee` is on `LeaveRequest` (Approved) during `dueDate`, throw Warning or Block assignment.

### UI Screens
- Kanban Board.
- List View.
- Task Details Drawer (Comments, Attachments, Subtasks).

---

## Module 7: Time Tracking
### Database Schema
```prisma
model TimeEntry {
  id          String    @id @default(uuid())
  taskId      String?   // Can be general (no task)
  userId      String
  startTime   DateTime
  endTime     DateTime? // Null = Running
  duration    Int?      // Computed in seconds
  description String?
}
```

### Logic
- **Global Timer**: Persistent component in TopBar.
- **Single Active Timer**: A user cannot have two `endTime: null` entries. Starting a new timer auto-stops the previous one.
- **Manual Logs**: Allowed but flagged in reports.

---

## Module 8: Calendar
### Logic
- **Unified View**: Merges `Tasks` (due dates), `LeaveRequests`, and `Events`.
- **Sync**: Dragging a task to a new date in Calendar updates `Task.dueDate`.
- **Filters**: "My Tasks", "Team Leave", "Client Meetings".

### UI Screens
- Month / Week / Day views (FullCalendar).
- Event Creation Modal.

---

## Module 9: Notifications
### Database Schema
```prisma
model Notification {
  id        String   @id @default(uuid())
  userId    String
  type      String   // "MENTION", "ASSIGNED", "DUE_SOON"
  title     String
  message   String
  hasRead   Boolean  @default(false)
  link      String?  // Deep link to resource
  createdAt DateTime @default(now())
}
```
### Logic
- **Realtime**: Socket.io emits `notification:new` to specific user room.
- **Aggregation**: "You have 5 new notifications".

---

## Module 10: Reports & Analytics
### Metrics
1.  **Agency Utilization**: `(Billable Hours / Total Hours) * 100`.
2.  **Project Profitability**: `Project Budget - (Hours * Hourly Rate)`.
3.  **Employee Performance**: Tasks Completed vs Overdue.

### UI Screens
- Reports Dashboard.
- Export to CSV/PDF.

---

## Validation & Edge Cases
1.  **Deleting Users**: soft-delete only (`deletedAt`). Maintain references for history.
2.  **Client Access**: Ensure `Project.clientId === CurrentUser.clientId` for all Client queries.
3.  **Concurrent Edits**: Use optimistic locking (versioning) for Task descriptions to prevent overwrite.
