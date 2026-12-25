# CivicFix AI — Official Design System

**Version:** 1.0 (Phase 2 Baseline)  
**Date:** 2026-12-25  
**Target Stack:** Tailwind CSS + shadcn/ui + Lucide React + Inter Font

---

## 1. Colour Tokens

White (`#FFFFFF`) is the dominant surface colour. Deep Navy (`#142B45`) anchors navigation and headings, Emerald Green (`#16845B`) drives primary actions, and Amber (`#F0B429`) / Red (`#D94B4B`) are reserved strictly for meaningful priority/warning/error states.

### CSS Custom Properties (`:root`)
```css
:root {
  /* Core Brand & Surfaces */
  --cfx-bg-surface: #FFFFFF;        /* Pure White: cards, topbar, modals, inputs */
  --cfx-bg-canvas: #F4F7FA;         /* Light Grey: secondary page background */
  --cfx-bg-highlight: #E9F4EF;      /* Pale Green: info banners, positive badges */
  --cfx-bg-navy-tint: #EAF0F6;      /* Soft Navy tint for secondary icon wells */

  /* Brand & Action */
  --cfx-navy: #142B45;              /* Deep Navy: headings, nav links, structural text */
  --cfx-navy-hover: #0F2136;        /* Deep Navy hover */
  --cfx-emerald: #16845B;           /* Emerald Green: primary CTA, positive states */
  --cfx-emerald-hover: #126B49;     /* Emerald hover */

  /* Typography */
  --cfx-text-primary: #142B45;      /* Headings & strong labels */
  --cfx-text-body: #344054;         /* Dark Grey: body copy, form labels */
  --cfx-text-muted: #667085;        /* Helper text, timestamps, captions */

  /* Borders */
  --cfx-border-subtle: #E7EDF2;     /* Card & table dividers */
  --cfx-border-input: #D0D5DD;      /* Form inputs & secondary buttons */

  /* Semantic & Priority States (Always paired with text + icon) */
  --cfx-status-success: #16845B;
  --cfx-status-warning: #F0B429;    /* Amber: medium priority, warnings */
  --cfx-status-warning-bg: #FFF8E6;
  --cfx-status-danger: #D94B4B;     /* Red: high/critical priority, errors */
  --cfx-status-danger-bg: #FDF0F0;
}
```

### Status & Priority Badge Mapping (Non-Colour Cues Required)
- **Submitted:** Neutral/Navy tint (`#EAF0F6` bg, `#142B45` text) + `Clock` icon + `"Submitted"`
- **Under Review:** Navy tint (`#EAF0F6` bg, `#142B45` text) + `Search` icon + `"Under Review"`
- **Assigned:** Pale Green (`#E9F4EF` bg, `#126B49` text) + `UserCheck` icon + `"Assigned"`
- **In Progress:** Amber tint (`#FFF8E6` bg, `#986B08` text) + `Wrench` icon + `"In Progress"`
- **Resolved:** Pale Green (`#E9F4EF` bg, `#16845B` text) + `CheckCircle2` icon + `"Resolved"`
- **Rejected:** Red tint (`#FDF0F0` bg, `#D94B4B` text) + `XCircle` icon + `"Rejected"`
- **Priority:** `Low` (Grey/Navy), `Medium` (Amber `#F0B429` + `"Medium"`), `High` (Red `#D94B4B` + `"High"`), `Critical` (Red `#D94B4B` + `AlertTriangle` + `"Critical"`).

---

## 2. Typography Tokens

- **Font Family:** `'Inter', system-ui, -apple-system, sans-serif`
- **Scale:**
  - `Display / Hero H1`: `clamp(2.25rem, 4vw, 3.5rem)` (`36px–56px`), weight `800`, line-height `1.15`, colour `#142B45`
  - `Page Title H1`: `1.75rem` (`28px`), weight `700`, line-height `1.25`, colour `#142B45`
  - `Section Heading H2`: `1.25rem` (`20px`), weight `600`, line-height `1.35`, colour `#142B45`
  - `Card Title H3`: `1.0625rem` (`17px`), weight `600`, line-height `1.4`, colour `#142B45`
  - `Body Text`: `0.9375rem–1rem` (`15px–16px`), weight `400`, line-height `1.6`, colour `#344054`
  - `Form Label`: `0.875rem` (`14px`), weight `600`, line-height `1.4`, colour `#142B45`
  - `Helper / Caption`: `0.8125rem` (`13px`), weight `400`, line-height `1.5`, colour `#667085`
  - `Table Header`: `0.75rem` (`12px`), weight `600`, uppercase/sentence-case, colour `#667085`

---

## 3. Spacing & Layout System

- **Spacing Scale:** `4px` base unit (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64px`).
- **Max Content Width:** `1200px` (Public/Citizen Portal), `1440px` (Authority Portal), `720px` (Focused Forms like Report a Problem).
- **Header Height:** `72px` desktop, `64px` mobile.
- **Authority Sidebar Width:** `260px` expanded desktop; collapsible drawer on `<1024px`.
- **Card Radius & Padding:** `12px–16px` border-radius, `1px solid #E7EDF2` border, `20px–24px` internal padding, `16px–24px` grid gap.
- **Breakpoints:** Mobile `< 640px`, Tablet `640px – 1023px`, Desktop `>= 1024px`.

---

## 4. Component Design Standards & Interactive States

All interactive controls (`Button`, `Input`, `Select`) enforce **minimum height `44px–48px`** for comfortable touch targets.

| Component | Default | Hover | Focus (`:focus-visible`) | Active | Disabled | Error | Loading |
|---|---|---|---|---|---|---|---|
| **Primary Button** (`#16845B` bg, `#FFFFFF` text) | Solid Emerald, `10px` radius | `#126B49` bg | `2px solid #142B45` + `2px` offset | Slight scale `0.99` | `50%` opacity, `not-allowed` | N/A | Spinner + `"Submitting..."` |
| **Secondary Button** (`#FFFFFF` bg, `#D0D5DD` border, `#142B45` text) | Crisp outline | `#F4F7FA` bg | `2px solid #142B45` + `2px` offset | `#E7EDF2` bg | `50%` opacity | N/A | Spinner + disabled |
| **Destructive Button** (`#D94B4B` bg, `#FFFFFF` text) | Solid Red | `#B93838` bg | `2px solid #142B45` + `2px` offset | `#A12F2F` bg | `50%` opacity | N/A | Spinner + `"Processing..."` |
| **Input / Textarea / Select** | `#FFFFFF` bg, `1px solid #D0D5DD`, `10px` radius | `#98A2B3` border | `2px solid #16845B` border | Same as focus | `#F4F7FA` bg | `#D94B4B` border + inline error text | Skeleton placeholder |
| **Card** | `#FFFFFF` bg, `1px solid #E7EDF2`, `14px` radius | Subtle border `#D0D5DD` (if clickable) | `2px solid #142B45` (if link card) | N/A | N/A | Red left border if alert card | Animated grey skeleton |
| **Table / Data Grid** | `#FFFFFF` rows, `#F4F7FA` header | `#F9FAFB` row hover | Row outline on keyboard focus | Selected row `#E9F4EF` | N/A | Inline error banner + Retry | 5-row skeleton |
| **Dialog / Modal** | `#FFFFFF`, `16px` radius, backdrop `rgba(20,43,69,0.45)` | N/A | Focus trapped inside dialog | N/A | N/A | Inline alert inside modal | Submit button spinner |
| **File Upload Dropzone** | Dashed `2px #D0D5DD`, `#F4F7FA` bg | `#E9F4EF` bg, `#16845B` border | `2px solid #142B45` | Drop highlight | `50%` opacity | `#FDF0F0` bg, `#D94B4B` border + reason | Progress bar + filename |

Additional standard components: **Tabs**, **Badges**, **Alerts** (Info `#E9F4EF`, Warning `#FFF8E6`, Error `#FDF0F0`), **Toast Notifications** (top-right, auto-dismiss 5s, `aria-live="polite"`), **Breadcrumbs**, **Pagination**, **Search Fields** (debounced 300ms with clear button), **Map Controls** (zoom, locate-me, legend), and **Charts** (clean Recharts bar/line/donut using `#142B45`, `#16845B`, `#F0B429`, `#D94B4B`).

---

## 5. Iconography (`lucide-react`)

- Standard sizes: `16px` (inline badges/helpers), `18px–20px` (buttons & nav items), `24px` (card headers).
- Every icon-only button (e.g., mobile menu, close modal, password toggle) **must** include `aria-label`. Navigation and status icons always pair with visible text labels.
