# CivicFix AI — Frontend Component Guide

**Version:** 1.0 (Phase 4)  
**Date:** 2026-12-25

---

## Component Organization
- `src/components/ui/Button.tsx`: Accessible button with `44px` minimum height, loading spinner, and `primary` (`#16845B`), `secondary` (`#142B45`), `outline`, `destructive` (`#D94B4B`), and `ghost` variants.
- `src/components/ui/StatusBadge.tsx`: `StatusBadge` and `PriorityBadge` pairing colour with text labels and `lucide-react` icons.
- `src/components/common/StateFeedback.tsx`: `LoadingSkeleton`, `EmptyState`, `ErrorAlert` (with retry), and `AppErrorBoundary`.
- `src/components/common/ProtectedImage.tsx`: Fetches private complaint images using Bearer JWT and renders a revocable `URL.createObjectURL` blob URL.
- `src/components/maps/LocationPickerMap.tsx`: Interactive Leaflet pin selector centered on Peshawar (`34.0151, 71.5249`).
- `src/components/maps/ComplaintsMap.tsx`: Marker map with status-coloured `CircleMarker`s and interactive popups.
- `src/app/layouts/CitizenLayout.tsx` & `AuthorityLayout.tsx`: Responsive navigation shells.
