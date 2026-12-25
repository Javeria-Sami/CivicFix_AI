# CivicFix AI — Wireframe Specifications

**Version:** 1.0  
**Date:** 2026-12-25  
**Design Tool Note:** Figma MCP/integration is not configured in this environment, so no external Figma file was created. Below are the complete, implementation-ready structural wireframes for desktop (`>=1024px`) and mobile (`<640px`) layouts.

---

## 1. Citizen Portal Wireframes

### 1.1 Landing Page (`CIT-01`)
- **Header (`72px`):** Left: `[MapPinned Icon] CivicFix AI` logo. Right: `How it works`, `Community Map`, `Help`, `[Outline Btn: Sign in]`, `[Emerald Btn: Report a Problem]`.
- **Hero (`#F4F7FA` / `#FFFFFF`):** Centered max-width `820px`. Pill badge `"Peshawar Community Reporting"`, H1 `"Make your community better, together."`, short plain-language subtitle, Primary CTA `[Emerald: Report a Problem]`, Secondary `[Outline: Track a Complaint]` + inline tracking code input (`CFX-2026-...`).
- **How It Works (3-column grid on desktop, 1-column on mobile):** White cards (`16px` radius) for `1. Describe & Pin`, `2. AI Organizes & Prioritizes`, `3. Track Resolution`.
- **Supported Categories:** 5 clean icon cards (`Road Damage`, `Garbage`, `Water Leakage`, `Drainage`, `Streetlights`).
- **Footer:** Simple links (`Help`, `Community Map`, `Authority Portal`) + copyright.

### 1.2 Citizen Dashboard (`CIT-05`)
- **Header:** Citizen Topbar (`Dashboard`, `Report a Problem`, `My Complaints`, `Community Map`, `Profile`, `Sign out`).
- **Top Row:** `"Welcome back, [Name]"` + right-aligned `[Emerald Btn: + Report a Problem]`.
- **KPI Strip (4 equal cards desktop, 2x2 mobile):** `Total Submitted`, `Pending Review`, `In Progress`, `Resolved`.
- **Recent Activity Card:** Up to 5 recent complaints with Tracking ID, Category, Status badge (icon + text), Date, and `"View"` link.

### 1.3 Report a Problem — 5-Step Guided Flow (`CIT-06`)
- **Container:** Centered `720px` white card on `#F4F7FA` canvas; top progress bar (`Step X of 5`).
- **Step 1 (What is the problem?):** 5 large selectable category cards (`min-height: 72px`) with Lucide icons.
- **Step 2 (Tell us what happened):** Plain-language textarea (`min-height: 140px`) + character counter (`10–2000`) + helper example.
- **Step 3 (Add a photograph — Optional):** Dashed dropzone (`"Tap to take a photo or choose from device"`), `JPEG/PNG/WebP up to 5 MB`, thumbnail preview + `"Remove"` button, `"Skip this step"` allowed.
- **Step 4 (Select the location):** Interactive Leaflet map (`height: 320px` desktop / `260px` mobile) centered on Peshawar + `"Use my current location"` button + optional landmark text input.
- **Step 5 (Review & Submit):** Summary card of all 4 inputs + `[Emerald Btn: Submit Complaint]`.
- **Confirmation View:** Pale Green (`#E9F4EF`) banner, large copyable Tracking Code (`CFX-2026-000142`), and `"Track My Complaint"` button.

### 1.4 Complaint Details (`CIT-08`)
- **Desktop (2-column 65/35):** Left: Tracking ID, Status & Priority badges, Description, AI Plain-Language Summary card (`#E9F4EF` `"We identified your problem as..."`), Photo preview, Map pin. Right: Vertical Status Timeline (`Submitted` -> `Under Review` -> `Assigned` -> `In Progress` -> `Resolved`) + Resolution Evidence.
- **Mobile:** Single-column stack; Timeline appears directly below Status header.

---

## 2. Authority Portal Wireframes

### 2.1 Authority Shell (`AUT-02` to `AUT-11`)
- **Desktop (`>=1024px`):** Fixed Left Sidebar (`260px`, Deep Navy `#142B45` text on `#FFFFFF` with `#E7EDF2` right border) + Topbar (`64px`, page title + user role pill + Sign out) + `#F4F7FA` main canvas.
- **Mobile (`<1024px`):** Topbar with hamburger button opening slide-over navigation drawer.

### 2.2 Authority Dashboard (`AUT-02`)
- **Row 1 (5 KPI Cards):** `Total`, `Submitted (New)`, `High / Critical`, `In Progress`, `Resolved`.
- **Row 2 (2-column 60/40):** Left: Category Distribution Bar Chart. Right: Geographic Hotspots mini-map.
- **Row 3:** Recent Unassigned / High-Priority Complaints table with `"Review"` button.

### 2.3 Complaint Management Table (`AUT-03`)
- **Top Filter Bar:** Search input (`Tracking ID or keyword`), Status select, Category select, Priority select, `"Reset"` button.
- **Data Table:** Columns: `Tracking ID`, `Category`, `Summary`, `Area`, `Priority` (badge), `Status` (badge), `Assigned To`, `Action` (`Review`).
- **Footer:** Pagination (`Showing 1–20 of 84`).

### 2.4 Authority Complaint Review & AI Panel (`AUT-04`)
- **Left Column (55% — Citizen Record):** Citizen text, uploaded photo, exact map pin, chronological status history, resolution evidence.
- **Right Column (45% — AI & Official Actions):**
  1. **AI Recommendation Card** (`#E9F4EF` border, `"AI Suggestion — Human Review Required"` badge): Suggested category, neutral summary, visible image evidence, deterministic priority score breakdown (`0–100` factors).
  2. **Duplicate Candidates Card:** Nearby matches with distance (`45m`), similarity (`88%`), `"Confirm Duplicate"` / `"Dismiss"` buttons.
  3. **Official Authority Decision Card:** Category/Priority override controls, `"Assign to Field Staff"` selector, `"Update Status"` selector + mandatory note for `Rejected`.
