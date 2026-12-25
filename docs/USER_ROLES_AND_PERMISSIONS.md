# CivicFix AI — User Roles and Permissions

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Standardized Role Model

CivicFix AI enforces a strict **4-role Role-Based Access Control (RBAC)** model. All permissions **must be enforced on the FastAPI backend** via dependency injection (`require_roles(...)`) and resource ownership checks—never solely in frontend navigation.

| Role Slug | Display Name | Primary Purpose |
|---|---|---|
| `citizen` | Citizen | Report community problems, upload photos, track own complaints, view privacy-safe community map. |
| `field_staff` | Field Staff | View assigned complaints, record field progress notes, upload resolution evidence. |
| `complaint_officer` | Complaint Officer | Review incoming complaints, inspect/override AI outputs, review duplicates, assign field staff, update official statuses. |
| `authority_admin` | Authority Administrator | Full operational oversight, manage staff accounts & roles, manage complaint categories, access full analytics. |

---

## 2. Role-Permission Matrix

Legend: **Yes** = Permitted | **Own** = Permitted only for own/assigned records | **No** = Denied (HTTP 403)

| Capability / Resource | Citizen | Field Staff | Complaint Officer | Authority Admin |
|---|---|---|---|---|
| Register self-service account | Yes (Public) | No (Admin creates) | No (Admin creates) | No |
| Log in / Log out / Reset own password | Yes | Yes | Yes | Yes |
| View / Edit own profile | Yes | Yes | Yes | Yes |
| Submit new complaint + upload images | Yes | Yes (if reporting) | No | No |
| Edit complaint description/location | Own (`submitted` only) | No | No | No |
| View own submitted complaints | Own | Own (if any) | Yes (All) | Yes (All) |
| View all complaints & search/filter | No | Assigned only | Yes | Yes |
| View public privacy-safe community map | Yes | Yes | Yes | Yes |
| View authority exact-location map | No | Assigned only | Yes | Yes |
| View AI analysis & duplicate candidates | Summary only (Own) | Assigned only | Yes (Full) | Yes (Full) |
| Override AI category / priority | No | No | Yes | Yes |
| Confirm / Dismiss duplicate matches | No | No | Yes | Yes |
| Assign complaint to Field Staff | No | No | Yes | Yes |
| Transition status: `submitted` → `under_review` | No | No | Yes | Yes |
| Transition status: `under_review` → `assigned` | No | No | Yes | Yes |
| Transition status: `assigned` → `in_progress` | No | Assigned only | Yes | Yes |
| Transition status: `in_progress` → `resolved` | No | No (submits completion) | Yes | Yes |
| Transition status: `submitted`/`under_review` → `rejected` | No | No | Yes | Yes |
| Upload resolution evidence & field notes | No | Assigned only | Yes | Yes |
| View authority analytics & reports | No | No | Yes | Yes |
| Create / deactivate staff accounts & roles | No | No | No | Yes |
| Create / edit / deactivate complaint categories | No | No | No | Yes |

---

## 3. Ownership & Security Rules

1. **Private Citizen Data Isolation:** A `citizen` requesting `GET /api/v1/complaints/{id}` for a complaint they did not create receives `HTTP 403 Forbidden`.
2. **Field Staff Assignment Isolation:** A `field_staff` user can only view details, add notes, or upload evidence for complaints with an active assignment to them (`complaint_assignments.assigned_to == current_user.id`).
3. **Self-Registration Guard:** Public `/auth/register` always assigns the `citizen` role and ignores any client-supplied `role` field.
4. **Privilege Escalation Prevention:** Only `authority_admin` can create or modify `field_staff`, `complaint_officer`, or `authority_admin` accounts.
5. **Auditability:** Every status change, assignment, AI override, and duplicate review records `actor_id` and UTC timestamp.
