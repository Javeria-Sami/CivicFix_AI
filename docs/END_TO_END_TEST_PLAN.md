# CivicFix AI — End-to-End Test Plan

**Date:** 2026-12-25

| Workflow | Scenario | Automated Test / Verification Method |
|---|---|---|
| **Workflow A** | Citizen registration, login, JWT `/me`, logout | `test_register_login_and_duplicate_rejection`, `test_e2e_workflows_a_through_h_and_security` |
| **Workflow B** | Complaint submission, tracking code, image upload | `test_full_complaint_lifecycle_and_rbac`, `test_e2e_workflows_a_through_h_and_security` |
| **Workflow C** | AI classification, summary, duplicates, priority, timeout fallback | `test_full_mocked_ai_pipeline_duplicates_and_rbac`, `test_ai_timeout_preserves_complaint_and_override_is_respected` |
| **Workflow D** | Officer review, duplicate confirm/dismiss, priority override | `test_e2e_workflows_a_through_h_and_security` |
| **Workflow E** | Assignment to Field Staff & role checks | `test_full_complaint_lifecycle_and_rbac`, `test_e2e_workflows_a_through_h_and_security` |
| **Workflow F** | Field staff `in_progress`, evidence upload, officer `resolved` | `test_e2e_workflows_a_through_h_and_security` |
| **Workflow G** | Citizen tracking & sanitized AI view | `test_e2e_workflows_a_through_h_and_security` |
| **Workflow H** | Public map, authority map, analytics summary | `test_e2e_workflows_a_through_h_and_security` |
| **Browser UI** | 375px–1440px responsive & live browser E2E | Pending Node.js LTS & live browser |
