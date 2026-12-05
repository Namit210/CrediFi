# PRD Requirement Traceability Matrix (45% Milestone)

| Requirement ID | User Journey / Feature | Frontend Screen / Route | Backend API & Model | Automated Test Coverage |
| :--- | :--- | :--- | :--- | :--- |
| `AUTH-001` | Registration & validation | `/register` | `POST /api/auth/register` (`User`, `registerSchema`) | `AUTH-T01`, `AUTH-T02`, `SEC-T01` |
| `AUTH-002` | Adaptive password hashing | `/register` | `bcryptjs` hash (`User.password` `select: false`) | `AUTH-T01` |
| `AUTH-003` | Cookie-based login | `/login` | `POST /api/auth/login` (`HttpOnly` JWT cookie) | `AUTH-T03`, `AUTH-T04` |
| `AUTH-004` | Session restoration | `AuthContext` (`Navbar`, `ProtectedRoute`) | `GET /api/auth/me` (`protect`) | `AUTH-T05`, `AUTH-T08` |
| `AUTH-005` | Logout & state clear | `Navbar` / Dashboards | `POST /api/auth/logout` | `AUTH-T06` |
| `AUTH-006` | Server-side role protection | `/investor/dashboard`, `/borrower/dashboard`, `/admin/dashboard` | `protect`, `authorize(...)`, `/api/*/overview` | `AUTH-T07` |
| `MKT-001` | Open published deal listing | `/marketplace` | `GET /api/deals` (`Deal`, `status: "open"`) | `MKT-T01` |
| `MKT-002` | Deal summary cards | `/marketplace` | `GET /api/deals` | `MKT-T01` |
| `MKT-003` | Case-insensitive search | `/marketplace` | `GET /api/deals?q=...` + rate limit | `MKT-T03` |
| `MKT-004` | Composable filters & reset | `/marketplace` | `GET /api/deals?assetType=...&minAPY=...` | `MKT-T04` |
| `MKT-005` | Deterministic sorting | `/marketplace` | `GET /api/deals?sort=...` | `MKT-T05` |
| `MKT-006` | Aggregate marketplace stats | `/marketplace` | `GET /api/deals/stats` | `MKT-T06` |
| `DEAL-001` | Deal detail retrieval | `/marketplace/[id]` | `GET /api/deals/:id` (`Deal`) | `DEAL-T01` |
| `DEAL-002` | Safe missing/malformed ID handling | `/marketplace/[id]` | `isValidObjectId` + 400/404 response | `DEAL-T02` |
| `DEAL-003` | Bounded funding progress (0–100%) | `/marketplace`, `/marketplace/[id]` | `calculateFundingProgress` | `validation.test.js` |
| `DEAL-004` | Terms display with units & definitions | `/marketplace/[id]` | `GET /api/deals/:id` | Verified in UI |
| `DEAL-005` | Risk & prototype disclosures | `/marketplace`, `/marketplace/[id]` | Static & API disclosure markers | Verified in UI |
| `DEAL-006` | Context-preserving navigation | `/marketplace` <-> `/marketplace/[id]` | URL query sync (`returnTo`) | Verified in UI |
| `VDR-001` | Deal document metadata | `/marketplace/[id]/data-room` | `DealDocument` schema | `VDR-T01` |
| `VDR-002` | Published-only visibility | `/marketplace/[id]/data-room` | `GET /api/documents/:dealId` (`isPublished: true`) | `VDR-T02` |
| `VDR-003` | Controlled category filtering | `/marketplace/[id]/data-room` | `DealDocument.category` enum | `VDR-T01` |
| `VDR-004` | Server-side data-room authorization | `/marketplace/[id]/data-room`, `/data-room` | `protect` + role/deal check | `VDR-T04`, `VDR-T05` |
| `VDR-006` | Placeholder labeling & no fake download | `/marketplace/[id]/data-room` | `isPlaceholder: true`, no `fileUrl` exposed | `VDR-T06` |
