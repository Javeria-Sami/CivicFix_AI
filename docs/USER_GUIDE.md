# CivicFix AI — User Guide

**Version:** 1.0 | **Demonstration Area:** Peshawar, Khyber Pakhtunkhwa

*(Note: Features marked "Pending Live Infra" require a live backend + PostgreSQL/PostGIS + Gemini API key to run in production.)*

---

## 1. Citizen Guide
1. **Access & Register:** Open the CivicFix AI home page (`/`), click **Report a Community Issue** or **Create Citizen Account** (`/register`), enter your full name, email, and password (minimum 8 characters).
2. **Sign In:** Use `/login` with your registered email and password.
3. **Report a Problem (`/citizen/report`):**
   - **Step 1:** Choose one of the 5 problem categories (Road Damage, Garbage Accumulation, Water Leakage, Drainage/Sewerage, Damaged Streetlights).
   - **Step 2:** Enter an optional short title and a clear description (at least 10 characters).
   - **Step 3:** Optionally attach a JPEG, PNG, or WebP photograph (max 5 MB).
   - **Step 4:** Tap the interactive map to place the location pin (or click **Use my location** if GPS is enabled) and add an optional landmark.
   - **Step 5:** Review your details and click **Submit Complaint**. Save your generated tracking code (e.g., `CFX-2026-A1B2C3`).
4. **Track Progress:** Visit **My Complaints** (`/citizen/complaints`) or enter your tracking code on the home page (`/track/:code`). You will see the current status badge, timeline, and plain-language AI summary when available.
5. **Community Map (`/map`):** View privacy-safe approximate markers across Peshawar filtered by category or status.

## 2. Field Staff Guide
1. Sign in at `/authority/login`.
2. Open **Resolutions** (`/authority/resolutions`) or **Complaints** (`/authority/complaints`) to see complaints actively assigned to you.
3. Open a complaint, update status from **Assigned** to **In Progress**, record work notes, and upload after-repair photo evidence. *(Field Staff cannot mark a complaint Resolved or Rejected—an officer verifies completion.)*

## 3. Complaint Officer Guide
1. Sign in at `/authority/login` to view the **Authority Dashboard** (`/authority/dashboard`).
2. Open **Complaints** (`/authority/complaints`) or **AI Review** (`/authority/ai-review`) to inspect citizen reports, AI suggested category/summary, deterministic priority rationale, and potential duplicate candidates.
3. **Confirm or Dismiss** duplicate candidates (complaints are never merged automatically).
4. **Override** category or priority if needed, **Assign** an active Field Staff member, and update official status (`Under Review`, `Assigned`, `In Progress`, `Resolved`, or `Rejected` with a mandatory reason).

## 4. Authority Administrator Guide
- Includes all Complaint Officer capabilities, plus:
  - **Staff Management (`/authority/staff`):** Create `field_staff`, `complaint_officer`, and `authority_admin` accounts and activate/deactivate users.
  - **Settings & Categories (`/authority/settings`):** Add new complaint categories, adjust priority weights, or deactivate categories.
  - **Analytics (`/authority/analytics`):** Review live aggregate counts by status, category, and priority.
