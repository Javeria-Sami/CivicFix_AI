# Phase 15 — React Router v7 Migration

- **Upgraded:** `react-router-dom` `6.30.6` → `^7.18.8` (`react-router-dom@^7.18.8`, peer-compatible with `react@18.3.1`).
- **API Surface Audited:** `BrowserRouter`, `Routes`, `Route`, `Navigate`, `Outlet`, `useNavigate`, `useLocation`, `useParams`, `Link`, `NavLink` across `App.tsx`, `main.tsx`, `AuthContext.tsx`, `CitizenLayout.tsx`, `AuthorityLayout.tsx`, and all 22 screens.
- **Code Changes Required:** None — React Router v7 preserved full compatibility with our v6-style declarative `<Routes>`/`<Route>`/`ProtectedRoute` tree.
- **Verification:** `tsc --noEmit` (`0` errors), `vite build` (`0` errors), and real Chrome Playwright navigation across Citizen, Officer, and Field Staff routes passed.
