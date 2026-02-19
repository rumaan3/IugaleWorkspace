# Iugale Workflow - UI Design System & Component Library

## 1. Design Philosophy & Theme Strategy

We are adopting a **Hybrid Design System**:
- **Core Structure**: shadcn/ui (Radix primitives) for accessible, headless functionality.
- **Aesthetic**: Material Design 3 (Material You) for visual styling.
- **Utility**: Tailwind CSS for layout and spacing.

### Theme Configuration (`tailwnd.config.js` strategy)

We will use CSS variables for all design tokens to support instant Dark/Light mode switching.

```css
:root {
  /* Material 3 Design Tokens - Light */
  --background: 0 0% 98%;      /* #FAFAFA (Surface) */
  --foreground: 240 10% 3.9%;  /* #09090B (On Surface) */
  
  --card: 0 0% 100%;           /* #FFFFFF */
  --card-foreground: 240 10% 3.9%;

  --popover: 0 0% 100%;
  --popover-foreground: 240 10% 3.9%;

  --primary: 262 83% 58%;      /* #6200EE (Deep Purple - MD3 Primary) */
  --primary-foreground: 210 40% 98%;

  --secondary: 240 4.8% 95.9%; /* #F4F4F5 (Surface Variant) */
  --secondary-foreground: 240 5.9% 10%;

  --muted: 240 4.8% 95.9%;
  --muted-foreground: 240 3.8% 46.1%;

  --accent: 262 83% 96%;       /* #F3E5F5 (Primary Container) */
  --accent-foreground: 262 83% 58%;

  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;

  --border: 240 5.9% 90%;
  --input: 240 5.9% 90%;
  --ring: 262 83% 58%;

  --radius: 1rem;              /* 16px (MD3 Large Rounding) */
}

.dark {
  /* Material 3 Design Tokens - Dark */
  --background: 240 10% 3.9%;  /* #09090B */
  --foreground: 0 0% 98%;      /* #FAFAFA */
  
  --card: 240 10% 3.9%;        /* Elevation 1 surface */
  --card-foreground: 0 0% 98%;
  
  --primary: 262 83% 70%;      /* #BB86FC (Lighter Purple for Dark Mode) */
  --primary-foreground: 240 5.9% 10%;
  
  /* ... mapped inverses ... */
}
```

### Typography
- **Font Family**: `Inter` (UI), `JetBrains Mono` (Code/IDs).
- **Scale**:
  - `h1`: 2.5rem, bold, tracking-tight.
  - `h2`: 2rem, semibold, tracking-tight.
  - `h3`: 1.5rem, semibold.
  - `body-lg`: 1.125rem.
  - `body`: 1rem.
  - `small`: 0.875rem, medium.
  - `tiny`: 0.75rem.

---

## 2. Layout System & Wireframes

### The App Shell (`DashboardLayout.tsx`)
A responsive, persistent shell.

1.  **Sidebar (Left, Fixed/Collapsible)**
    -   **Width**: `w-64` (expanded) / `w-20` (collapsed).
    -   **Styling**: `border-r bg-card/50 backdrop-blur-xl` (Glassmorphism).
    -   **Sections**:
        -   **Header**: Logo + Agency Name.
        -   **Nav Main**: Dashboard, Projects, Tasks, Calendar, Clients.
        -   **Nav Admin**: Agency Settings, Billing, Users.
        -   **Footer**: User Profile (Avatar + Name + Dropdown).
    -   **Interaction**: Collapsible via a chevron button. Tooltip on hover when collapsed.

2.  **Top Bar (Top, Sticky)**
    -   **Height**: `h-16`.
    -   **Content**:
        -   **Left**: Breadcrumbs (e.g., `Home / Projects / Website Redesign`).
        -   **Center**: Global Command Search (`Cmd+K`) - "Search projects, tasks, or commands...".
        -   **Right Actions**:
            -   **Timer Widget**: `[Play/Pause] 00:42:15 - "UX Research"` (Floating pill).
            -   **Notifications**: Bell icon with red dot badge.
            -   **Theme Toggle**: Sun/Moon.

3.  **Main Content Area**
    -   **Padding**: `p-6` or `p-8`.
    -   **Container**: `max-w-7xl mx-auto` for readability on huge screens.
    -   **Transition**: `AnimatePresence` page transitions (fade-in, slide-up).

4.  **Right Drawer (Overlay)**
    -   Used for: Task Details, Calendar Event Creation, Notifications.
    -   **Width**: `w-[400px]` to `w-[600px]`.
    -   **Behavior**: Slides in from right, backdrop dims (`bg-background/80`).

---

## 3. Component Inventory (shadcn/ui + MD3)

We will customize base shadcn components to feel "Material".

### Atoms
-   **Buttons**:
    -   `default`: Primary color, `rounded-full` (MD3 pill shape), shadow-md.
    -   `secondary`: Surface variant background, flat.
    -   `ghost`: Hover effect only.
    -   `fab`: Floating Action Button (bottom-right on mobile), large icon, shadow-lg.
-   **Inputs**:
    -   `filled`: BG-secondary, underline style (classic Material) OR `outlined` with rounded border. We will use **Outlined** with `rounded-md` (8px) for SaaS density.
    -   `floating-label`: Placeholder moves up on focus.
-   **Cards**:
    -   `Card`: `rounded-xl`, `border-none`, `shadow-sm` (elevation 1).
    -   `CardHeader`: Clean with subtle separator usage.

### Molecules
-   **Data Tables (TanStack Table)**:
    -   **Header**: Sticky, sortable columns.
    -   **Rows**: Hover triggers `bg-accent/50`.
    -   **Actions**: Row actions menu (3 dots) on the right.
    -   **Pagination**: Bottom right.
    -   **Toolbar**: Search input + "View Options" + "Filter" chips.
-   **Kanban Board**:
    -   **Columns**: `bg-secondary/30` rounded containers.
    -   **Cards**: Draggable, `bg-card`, shadow-sm, tags visible.
-   **Statistics Cards**:
    -   Icon (left, colored bg) + Value (large) + Label (muted) + Trend (+12% green).

### Organisms
-   **Calendar Widget**:
    -   FullCalendar implementation tailored to shadcn style.
    -   Events as colored pills.
-   **File Uploader**:
    -   Drag & drop zone with dashed border `border-dashed`.
    -   List of files with progress bars.

---

## 4. Accessibility Rules (A11y)
1.  **Contrast**: All text must meet WCAG AA (4.5:1).
2.  **Focus States**: Visible `ring-2 ring-primary ring-offset-2` on all interactive elements.
3.  **Keyboard Nav**: Full keyboard support specific to complex widgets (Grid navigation for tables).
4.  **Screen Readers**: `aria-label` on all icon-only buttons (Sidebars, Actions).
5.  **Reduced Motion**: Respect `prefers-reduced-motion` for animations.

## 5. Implementation Roadmap
1.  Install `shadcn/ui`.
2.  Configure `tailwind.config.js` with MD3 colors.
3.  Create/Overwrite `components/ui/button.tsx` to force `rounded-full` (pill) style.
4.  Build `Sidebar.tsx` and `Topbar.tsx` shell components.
5.  Create `DataTable` reusable component (sorting, filtering, pagination built-in).
