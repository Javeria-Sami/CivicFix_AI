# CivicFix AI — Workflows and Use Cases

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Complaint Status Lifecycle

### Valid States
1. `submitted` — Initial state upon citizen submission.
2. `under_review` — Complaint Officer is reviewing details, AI output, and duplicate candidates.
3. `assigned` — Assigned to Field Staff / maintenance team.
4. `in_progress` — Field Staff has started work on the issue.
5. `resolved` — Work completed and verified by Complaint Officer / Authority Admin.
6. `rejected` — Invalid, spam, or out-of-jurisdiction complaint closed by Officer/Admin with mandatory reason.

### State Transition Matrix

| From | To | Authorized Role(s) | Notes |
|---|---|---|---|
| *(new)* | `submitted` | `citizen` | Automatic on creation |
| `submitted` | `under_review` | `complaint_officer`, `authority_admin` | Officer begins review |
| `submitted` | `assigned` | `complaint_officer`, `authority_admin` | Direct assignment |
| `submitted` | `rejected` | `complaint_officer`, `authority_admin` | Mandatory rejection note |
| `under_review` | `assigned` | `complaint_officer`, `authority_admin` | Requires assignee |
| `under_review` | `rejected` | `complaint_officer`, `authority_admin` | Mandatory rejection note |
| `assigned` | `in_progress` | `field_staff` (assigned), `complaint_officer`, `authority_admin` | Field work started |
| `in_progress` | `resolved` | `complaint_officer`, `authority_admin` | After reviewing field completion/evidence |
| `assigned` | `under_review` | `complaint_officer`, `authority_admin` | Re-triage if reassigned |

```mermaid
stateDiagram-v2
    [*] --> submitted : Citizen submits
    submitted --> under_review : Officer opens review
    submitted --> assigned : Officer assigns directly
    submitted --> rejected : Officer rejects (note required)
    under_review --> assigned : Officer assigns Field Staff
    under_review --> rejected : Officer rejects (note required)
    assigned --> in_progress : Field Staff starts work
    assigned --> under_review : Officer re-triages
    in_progress --> resolved : Officer/Admin verifies resolution
```

---

## 2. Core Workflows

### Workflow A: Citizen Submission
```mermaid
flowchart LR
    A[Citizen opens Report Form] --> B[Select Category & Enter Description]
    B --> C[Optional: Upload Photo]
    C --> D[Select Location on Map / GPS]
    D --> E[Client & Server Validation]
    E -->|Valid| F[Save Complaint + Generate Tracking Code]
    F --> G[Trigger AI Analysis]
    G --> H[Show Confirmation & Tracking Code]
    E -->|Invalid| B
```

### Workflow B: AI Analysis Pipeline
```mermaid
flowchart TD
    A[Receive Saved Complaint] --> B[Validate Text & Optional Image]
    B --> C{Gemini API Available?}
    C -->|Yes| D[Run Structured Classification, Summary & Image Evidence]
    D --> E[Validate JSON with Pydantic]
    E -->|Valid| F[Generate Embedding + PostGIS Radius Search]
    F --> G[Compute Hybrid Duplicate Candidates]
    G --> H[Run Deterministic Priority Ruleset]
    H --> I[Persist AIAnalysis & DuplicateMatches]
    C -->|No / Timeout| J[Mark ai_status = unavailable; Run Fallback Rules]
```

### Workflow C: Authority Processing
1. Complaint Officer opens Authority Dashboard and filters `submitted` / high-priority complaints.
2. Officer reviews citizen text, photograph, AI suggested category/summary, and flagged duplicate candidates.
3. Officer confirms or overrides category/priority and dismisses or confirms duplicate candidates.
4. Officer assigns the complaint to a `field_staff` member; status transitions to `assigned` and history is logged.

### Workflow D: Field Resolution
1. Field Staff logs in and views their assigned complaints.
2. Field Staff visits the location, performs physical work outside the system, adds progress notes (`in_progress`), and uploads resolution photo evidence.
3. Complaint Officer / Authority Admin verifies the evidence and marks the complaint `resolved`.
4. Citizen views the updated `resolved` status and resolution note in their dashboard/tracking page.

---

## 3. Use Case Summary Diagram

```mermaid
flowchart LR
    CIT(["Citizen"])
    FS(["Field Staff"])
    CO(["Complaint Officer"])
    AA(["Authority Admin"])

    UC1["Submit Complaint & Photo"]
    UC2["Track Complaint & History"]
    UC3["View Community Map"]
    UC4["Review AI & Duplicates"]
    UC5["Assign & Update Status"]
    UC6["Upload Resolution Evidence"]
    UC7["Manage Staff & Categories"]

    CIT --> UC1
    CIT --> UC2
    CIT --> UC3
    CO --> UC4
    CO --> UC5
    FS --> UC6
    AA --> UC4
    AA --> UC5
    AA --> UC7
```
