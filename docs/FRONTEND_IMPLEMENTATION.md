# CivicFix AI — Frontend Implementation

**Version:** 1.0 (Phase 4)  
**Date:** 2026-12-25  
**Location:** `apps/web/`

---

## 1. Architecture & Stack
- **Core:** React 18, TypeScript, Vite, Tailwind CSS, Lucide React.
- **Routing:** `react-router-dom` v6 with `CitizenLayout` (public & citizen topbar) and `AuthorityLayout` (260px sidebar + mobile drawer).
- **Server State:** `@tanstack/react-query` v5 (`QueryClient` with `staleTime: 30_000`, `retry: 1`).
- **Forms & Validation:** `react-hook-form` + `zod` schemas (`src/schemas/forms.ts`).
- **Maps:** `leaflet` + `react-leaflet` with OpenStreetMap tiles.

## 2. Implemented Screens (22+ Routes)
- **Public & Citizen Portal:** Landing (`/`), Login (`/login`), Register (`/register`), Forgot Password (`/forgot-password`), Community Map (`/map`), Help (`/help`), Public Tracking (`/track/:code`), Citizen Dashboard (`/citizen/dashboard`), Report a Problem 5-step wizard (`/citizen/report`), My Complaints (`/citizen/complaints`), Complaint Details (`/citizen/complaints/:id`), Notifications (`/citizen/notifications`), Profile (`/citizen/profile`).
- **Authority Portal:** Authority Login (`/authority/login`), Authority Dashboard (`/authority/dashboard`), Complaint Management (`/authority/complaints`), Authority Complaint Review (`/authority/complaints/:id`), AI Review Queue (`/authority/ai-review` — Phase 5 placeholder), Geographic Intelligence (`/authority/map`), Assignments (`/authority/assignments`), Resolutions (`/authority/resolutions`), Analytics (`/authority/analytics`), Staff Management (`/authority/staff` — `authority_admin` only), Settings & Categories (`/authority/settings` — `authority_admin` only).

## 3. Running Locally (Requires Node.js LTS >= 20)
```powershell
cd apps/web
npm install
npm run dev
```
