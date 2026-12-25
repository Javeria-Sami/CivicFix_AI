# CivicFix AI — UI/UX and HCI Specification

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Official Design System

| Token | Colour | Hex | Usage |
|---|---|---|---|
| Main Background | White | `#FFFFFF` | Cards, topbar, primary surfaces |
| Secondary Background | Light Grey | `#F4F7FA` | Page canvas, subtle containers |
| Primary Text & Nav | Deep Navy | `#142B45` | Headings, navigation, primary structural elements |
| Primary Action | Emerald Green | `#16845B` | Primary CTA buttons, positive actions, active brand mark |
| Light Green Surface | Pale Green | `#E9F4EF` | Informational banners, positive badges |
| Body Text | Dark Grey | `#344054` | Readable body copy and form labels |
| Medium Priority | Amber | `#F0B429` | Medium priority & warning indicators |
| High-Priority / Alert | Red | `#D94B4B` | High/critical priority & error states |

- **Typography:** `Inter` (weights 400, 500, 600, 700). Minimum body size `14px`–`16px`; comfortable line-height (`1.5–1.75`).
- **Components:** Card radius `12px–16px`; button & input minimum height `44px–48px`; consistent `16px–20px` icon sizes (`lucide-react`).

---

## 2. Portal Separation & Navigation

### 2.1 Public & Citizen Portal (11 Pages)
1. Landing Page (`/`)
2. Citizen Login (`/login`)
3. Citizen Registration (`/register`)
4. Forgot Password (`/forgot-password`)
5. Citizen Dashboard (`/citizen/dashboard`)
6. Report a Problem (`/citizen/report`)
7. My Complaints (`/citizen/complaints`)
8. Complaint Details (`/citizen/complaints/:id` & public `/track/:code`)
9. Community Map (`/map`)
10. User Profile (`/citizen/profile`)
11. Help & Support (`/help`)

### 2.2 Authority Portal (11 Pages)
1. Authority Login (`/authority/login`)
2. Authority Dashboard (`/authority/dashboard`)
3. Complaint Management (`/authority/complaints`)
4. Complaint Details (`/authority/complaints/:id`)
5. AI Analysis Review (`/authority/ai-review`)
6. Geographic Intelligence (`/authority/map`)
7. Assignment Management (`/authority/assignments`)
8. Resolution Management (`/authority/resolutions`)
9. Analytics & Reports (`/authority/analytics`)
10. Staff Management (`/authority/staff` — `authority_admin` only)
11. Settings & Categories (`/authority/settings` — `authority_admin` only)

---

## 3. HCI Principles & Accessibility

Applied across all screens using **Nielsen's 10 Usability Heuristics** and **Shneiderman's Eight Golden Rules**:
1. **Plain Language (Match Real World):** Display *"We identified your problem as Road Damage"* instead of *"Multimodal infrastructure anomaly classification"*.
2. **Non-Colour Status Cues:** Every status and priority badge pairs colour with an explicit text label and icon (e.g., `[Amber Dot] Medium Priority`, `[Check Icon] Resolved`).
3. **Visibility of System Status:** Upload progress indicators, loading skeletons, submission confirmation with copyable tracking code, and chronological status timeline.
4. **Error Prevention & Recovery:** Inline Zod validation before submission, file type/size hints (`JPEG/PNG/WebP, max 5 MB`), and confirmation dialogs before rejecting complaints or deactivating staff.
5. **Responsive Breakpoints:** Mobile (`<640px`, single-column + bottom/drawer nav), Tablet (`640px–1024px`), Desktop (`>1024px`, persistent sidebar in portals).
6. **Accessibility:** Semantic `<label>` elements, `aria-live` status announcements, full keyboard tab order, and `2px` visible focus rings.
