# QA Notes — Team Collaboration SaaS

## Environment & Servers
- **Frontend (Vite):** Runs locally (e.g., `http://localhost:5173/` or `http://localhost:5174/`)
- **Backend (Express API):** Runs on `http://localhost:4000` (`server/index.js`) with file storage in `server/tasks.json`

## Pages & Components Covered
- **UI Components:** `Badge.tsx`, `EmptyState.tsx`, `Modal.tsx`
- **Pages:** `LoginPage.tsx`, `DashboardPage.tsx`, `MyWorkPage.tsx`, `OrganizationPage.tsx`, `NotificationsPage.tsx`

## Functional & UI QA Checklist
- [ ] TypeScript / Vite compiles with zero errors or warnings
- [ ] Workspace switcher updates active workspace title, status, and task list
- [ ] Adding, editing, completing, filtering, searching, sorting, and deleting tasks behave as expected
- [ ] Empty states display cleanly when filters match no items
- [ ] Modals open, validate inputs, save changes, and close properly
- [ ] Navigation across `LoginPage`, `DashboardPage`, `MyWorkPage`, `OrganizationPage`, and `NotificationsPage` works smoothly

## Responsive & Layout Checks
- [ ] Desktop view (1280px+): Header, filters, cards, and tables align cleanly
- [ ] Tablet / Mobile view (375px–768px in DevTools): No unwanted horizontal overflow; buttons, filters, and cards wrap or scroll cleanly

## Screenshots to Save in `docs/screenshots/`
- `01-login-page.png`
- `02-dashboard-page.png`
- `03-my-work-page.png`
- `04-organization-page.png`
- `05-notifications-page.png`
