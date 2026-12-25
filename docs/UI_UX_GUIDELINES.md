# CivicFix AI — UI/UX Guidelines (Updated Phase 2)

**Version:** 2.0  
**Date:** 2026-12-25

---

## 1. Design Direction
Clean, trustworthy civic technology: white primary surfaces (`#FFFFFF`), soft grey canvas (`#F4F7FA`), deep navy navigation and headings (`#142B45`), emerald green primary actions (`#16845B`), pale green highlights (`#E9F4EF`), and restrained amber (`#F0B429`) / red (`#D94B4B`) priority accents.

## 2. Core UX Rules
1. **Plain Language First:** Replace technical AI/ML terms with clear citizen-friendly phrasing (e.g., *"We identified your problem as Road Damage"* instead of *"Multimodal anomaly classification"*).
2. **Guided 5-Step Reporting:** Category -> Description -> Optional Photo -> Location -> Review & Submit. Never force optional fields.
3. **Clear AI vs. Human Boundary:** In the Authority Portal, always label AI outputs as *"AI Recommendation (Needs Review)"* and keep official status/priority decisions clearly separated.
4. **Privacy by Design:** Public maps and `/track/:code` views never expose citizen names, emails, or exact home coordinates.
5. **Non-Colour Status Indicators:** Always pair status/priority colours with text labels and icons.
6. **Responsive Mobile-First Forms:** `44–48px` touch targets, camera upload support, and manual map pin fallback if GPS is unavailable.

## 3. Navigation Structure
- **Public & Citizen Portal:** Home (`/`), Report a Problem (`/citizen/report`), My Complaints (`/citizen/complaints`), Community Map (`/map`), Track (`/track/:code`), Profile (`/citizen/profile`), Help (`/help`).
- **Authority Portal:** Dashboard (`/authority/dashboard`), Complaints (`/authority/complaints`), AI Review (`/authority/ai-review`), Geographic Intel (`/authority/map`), Assignments (`/authority/assignments`), Resolutions (`/authority/resolutions`), Analytics (`/authority/analytics`), Staff (`/authority/staff` — Admin only), Settings (`/authority/settings` — Admin only).

*(See `docs/DESIGN_SYSTEM.md`, `docs/SCREEN_INVENTORY.md`, `docs/HCI_EVALUATION.md`, and `docs/WIREFRAME_SPECIFICATIONS.md` for full Phase 2 specifications.)*
