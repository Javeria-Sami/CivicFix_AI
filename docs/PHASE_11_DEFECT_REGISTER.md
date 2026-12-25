# Phase 11 Defect Register

**Date:** 2026-12-25

| Defect ID | Severity | Original Behaviour | Root Cause | Fix | Files Changed | Verification |
|---|---|---|---|---|---|---|
| **DEF-11-01** | **Medium** | `768x1024` tablet viewport on `/citizen/complaints` had horizontal overflow (`scrollW: 845 > 768`). | `CitizenLayout` used `md:flex` (`768px`), squeezing 8 nav links/buttons into the `768px` header; `MyComplaintsPage` used `sm:grid-cols-4`. | Changed `CitizenLayout` desktop nav breakpoint from `md:` to `lg:` (`1024px`) and `MyComplaintsPage` filter grid to `sm:grid-cols-2 lg:grid-cols-4`. | `apps/web/src/app/layouts/CitizenLayout.tsx`, `apps/web/src/pages/citizen/MyComplaintsPage.tsx` | **PASSED** (`scrollW: 768 == 768`, `overflow: false` in Chrome) |
| **DEF-11-02** | **Low** | Browser console logged `404 (Not Found)` for `/favicon.ico` during Chrome walkthrough. | `apps/web/index.html` lacked a `<link rel="icon">` tag. | Added inline SVG data-URI favicon in `index.html`. | `apps/web/index.html` | **PASSED** (`console_errors: []` in Chrome) |
