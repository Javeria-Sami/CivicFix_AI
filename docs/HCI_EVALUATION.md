# CivicFix AI — HCI Evaluation & Accessibility Review

**Version:** 1.0  
**Date:** 2026-12-25  
**Evaluation Method:** Structured **Expert Heuristic Review** against Nielsen's 10 Usability Heuristics, Shneiderman's Eight Golden Rules, and WCAG 2.1 AA principles. *(Note: No live participant usability testing was conducted in Phase 2; genuine user testing is scheduled for Phase 6.)*

---

## 1. Nielsen's 10 Usability Heuristics Evaluation

| # | Heuristic | Design Implementation | Example Screen | Expected User Benefit | Evaluation Method |
|---|---|---|---|---|---|
| 1 | **Visibility of system status** | Upload progress bars, loading skeletons, AI `"Analyzing..."` indicator, and chronological status timeline. | Report a Problem (`/citizen/report`), Complaint Details | Users always know if an upload, submission, or repair is progressing. | Heuristic inspection + Phase 6 task timing |
| 2 | **Match between system and real world** | Plain language (*"We identified your problem as Road Damage"*); familiar 5 categories. | Landing Page, Report a Problem | Ordinary citizens understand prompts without technical jargon. | Readability & terminology audit |
| 3 | **User control and freedom** | Step-by-step form allows Back/Edit before submit; citizens can edit `submitted` reports; cancel buttons in all modals. | Report a Problem, Modals | Prevents trapping users in accidental selections. | Navigation flow walkthrough |
| 4 | **Consistency and standards** | Single `#FFFFFF`/`#142B45`/`#16845B` palette, uniform `44–48px` buttons, consistent status badges across portals. | All 22 screens | Reduces learning curve between Citizen and Authority views. | Cross-screen token audit |
| 5 | **Error prevention** | Inline Zod validation, explicit file limits (`JPEG/PNG/WebP, max 5 MB`), confirmation dialog before `rejected` transition. | Report a Problem, Authority Review | Stops invalid submissions and irreversible mistakes before they happen. | Negative-path validation check |
| 6 | **Recognition rather than recall** | Visual category cards with icons, interactive map pin picker, and status legend on maps. | Report a Problem, Community Map | Users pick from visible options rather than memorizing codes or coordinates. | Form cognitive-load review |
| 7 | **Flexibility and efficiency of use** | Public `/track/:code` lookup without login; Authority table supports combined search, filters, and quick-assign. | Public Tracking, Authority Complaints | Citizens track fast; officers process high volumes efficiently. | Role workflow efficiency check |
| 8 | **Aesthetic and minimalist design** | Spacious cards, `720px` max-width forms, zero unnecessary charts on Citizen Dashboard. | Citizen Dashboard, Landing Page | Keeps focus on reporting and tracking without visual clutter. | Visual hierarchy inspection |
| 9 | **Help users recognize, diagnose, and recover from errors** | Plain-language error banners with actionable next steps (e.g., *"AI summary is temporarily unavailable — your complaint was saved safely."*). | Report a Problem, Login | Users recover smoothly without losing complaint data. | Error-state audit |
| 10 | **Help and documentation** | Dedicated `/help` page with step-by-step photo/location tips and inline helper text under form fields. | Help & Support (`/help`), Report Form | Self-service guidance for first-time smartphone/web users. | Content clarity check |

---

## 2. Shneiderman's Eight Golden Rules Evaluation

| # | Golden Rule | Design Implementation | Example Screen | Expected User Benefit | Evaluation Method |
|---|---|---|---|---|---|
| 1 | **Strive for consistency** | Identical header/sidebar patterns, badge semantics, and button hierarchy across portals. | All screens | Predictable interaction model. | Design system audit |
| 2 | **Seek universal usability** | `44–48px` touch targets, `Inter` >= 14px body text, manual map fallback if GPS denied. | Report a Problem (Mobile) | Works across literacy levels and devices. | Responsive & contrast check |
| 3 | **Offer informative feedback** | Toast confirmations, inline field validation, and copyable `CFX-2026-XXXXXX` confirmation card. | Report Confirmation, Status Update | Immediate certainty that actions succeeded. | State-matrix verification |
| 4 | **Design dialogs to yield closure** | Clear 5-step reporting sequence ending in a dedicated confirmation screen with tracking number. | Report a Problem | Satisfying, unambiguous completion. | Flow completion check |
| 5 | **Prevent errors** | Disabled submit during upload, magic-byte file checks, and state-machine enforcement. | Authority Review, Report Form | Eliminates invalid state transitions. | Boundary & form review |
| 6 | **Permit easy reversal of actions** | Photo removal before submit, step navigation, and officer priority/category override. | Report Form, Authority AI Review | Safe exploration without fear of mistakes. | Undo/override path check |
| 7 | **Keep users in control** | AI outputs are labeled as *"AI Suggestion"* requiring human confirmation; GPS permission is optional. | Authority AI Review, Report Form | Citizens and officers retain final authority. | AI boundary audit |
| 8 | **Reduce short-term memory load** | Citizen info, photo, and AI summary appear side-by-side on Authority Review; tracking code auto-copied. | Authority Complaint Detail | No tab-switching needed to verify a report. | Split-pane layout review |

---

## 3. WCAG 2.1 AA Accessibility & Responsive Standards

- **Contrast:** `#142B45` on `#FFFFFF` (13.9:1), `#344054` on `#FFFFFF` (10.3:1), `#FFFFFF` on `#16845B` (4.6:1) — all meet or exceed 4.5:1 AA contrast.
- **Non-Colour Status Cues:** Every status and priority badge pairs colour with a text label and Lucide icon.
- **Keyboard & Screen Readers:** Logical `<h1>`–`<h3>` hierarchy, explicit `<label for>`, `aria-describedby` for form errors, `aria-live="polite"` for status updates, and `2px` `#142B45` visible focus rings.
- **Touch Targets & Mobile:** Minimum `44px–48px` interactive targets, single-column forms on `<640px`, zero horizontal scrolling, and mobile-friendly drawer navigation.
