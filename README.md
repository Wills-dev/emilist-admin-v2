# Emilist Admin Dashboard

Administration frontend for the Emilist services marketplace, built with Next.js App Router and TypeScript.

The application currently provides a responsive dashboard shell, desktop and mobile navigation, loading skeletons, empty states, error recovery, and access-state pages. Login and authenticator MFA are connected through server routes and HttpOnly cookies; live marketplace integrations are not connected. Anonymous dashboard visits retain a public synthetic fixture preview. Authenticated Jobs and Materials catalog visits use the documented read-only integrations described below; other unconnected screens remain fixtures.

## Technology stack

| Area                    | Technologies                                                            |
| ----------------------- | ----------------------------------------------------------------------- |
| Application             | Next.js 16, React 19, strict TypeScript                                 |
| UI                      | Tailwind CSS v4, shadcn-style source primitives, Radix UI, Lucide React |
| Data and state          | Axios, TanStack Query, Zustand                                          |
| Validation and feedback | Zod, Sonner                                                             |
| Testing                 | Vitest, React Testing Library, Playwright                               |
| Code quality            | ESLint, Prettier                                                        |

Authentication forms use React Hook Form and Zod. Overview charts use Recharts through the shared shadcn-style chart container. Exact dependency versions are recorded in [package.json](package.json) and `package-lock.json`. The project uses TypeScript 6 and ESLint 9 for compatibility with the configured lint plugins; the documented tooling limitation is that ESLint 9 is out of support.

## Installation

Requirements: Node.js 24 and npm 11 or newer. The Node version is specified in `.nvmrc`.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The root route redirects to `/login`. The synthetic shell runs without a backend. Authentication requires the private `EMILIST_API_URL` setting.

## Environment configuration

Private authentication configuration is validated in `src/config/authServerEnv.ts`.
Browser configuration is validated in `src/config/env.ts`.

| Variable                     | Purpose                                                       | Default                     |
| ---------------------------- | ------------------------------------------------------------- | --------------------------- |
| `EMILIST_API_URL`            | Server-only backend URL, e.g. `https://be.emilist.com/api/v1` | Required for authentication |
| `EMILIST_API_TIMEOUT_MS`     | Upstream timeout, 1000–30000 milliseconds                     | `12000`                     |
| `NEXT_PUBLIC_API_TIMEOUT_MS` | Browser request timeout, 1000–120000 milliseconds             | `15000`                     |

Use [.env.example](.env.example) as the configuration reference. Keep the browser
timeout above the upstream timeout. Production backend URLs must use HTTPS.
Backend URLs and access tokens stay server-only. Browser requests use only the
same-origin `/api/admin-auth/*` handlers; legacy public backend URL settings are
not used. Local environment files are excluded from version control.

## Architecture

Business domains use feature-based organization. Shared UI follows Atomic Design composition levels while retaining `components/ui` as the shadcn primitive layer.

```text
src/
  app/                     # Routes, layouts, loading and error boundaries
    (dashboard)/dashboard/
    forbidden/
    unauthorized/
  components/
    ui/                    # shadcn primitives: Button, Skeleton
    molecules/             # PageHeader, EmptyState
    organisms/             # DashboardHeader, DashboardSidebar
    templates/             # DashboardLayout
  features/
    dashboard/components/  # DashboardOverview
  hooks/useSidebarStore/   # Shared navigation state
  config/                  # Environment validation
  lib/
    api/                   # Axios client and error normalization
    auth/                  # Permission checks and session adapter interface
    query/                 # Query client factory and query keys
    utils/                 # cn() class composition
  providers/AppProviders/  # Query provider and notifications
  test/                    # Test setup
e2e/                       # Browser tests
```

Features own their components, services, API hooks, schemas, and types as needed. Domain-specific components remain in their features regardless of visual complexity. Shared UI has no dependencies on feature-specific services, schemas, types, or API hooks.

`components/ui` supplies foundational atoms; there is no separate `atoms` directory. Compound shadcn primitives also stay in `ui`. Molecules combine focused UI elements, organisms define shared interface regions, and templates compose layout around screen content without fetching business data. Providers and infrastructure remain outside this hierarchy.

Route files compose feature screens and layouts. Server Components are the default; interactive components establish explicit client boundaries.

## Development conventions

- Give every reusable component its own PascalCase folder and matching file, such as `Button/Button.tsx`. Colocate meaningful tests as `Button.test.tsx`.
- Give each custom hook a dedicated camelCase folder and filename beginning with `use`, such as `useSidebarStore/useSidebarStore.ts`.
- Use Tailwind v4 utilities and semantic tokens from `src/app/globals.css`. Use `cn()` for conditional classes. The current interface uses neutral tokens, system fonts, and light mode.
- Preserve shadcn configuration in `components.json`. Adapt generated component paths to the PascalCase convention and update imports.
- Keep presentation, data access, and business logic separate. Add abstractions only when actual reuse justifies them.
- Preserve semantic markup, keyboard navigation, visible focus, responsive layouts, and clear loading, empty, error, disabled, and pending states.

See [AGENTS.md](AGENTS.md) for the complete engineering conventions.

## API and state management

`src/lib/api/apiClient.ts` centralizes browser requests with a bounded timeout, same-origin authentication route allowlist, credentials, and safe error normalization. Feature API functions own requests and hooks own TanStack Query mutations. Only login, verification, and local logout are enabled; arbitrary administrative API transport stays blocked. Server-only authentication services validate and forward the confirmed backend requests. Raw backend errors and final access tokens are never returned to browser JavaScript. The current-user identity endpoint is also enabled through its authenticated same-origin handler.

Feature service functions own API calls and typed contracts; dedicated feature hooks own TanStack Query integration. Presentation components do not call Axios directly. Services must use confirmed backend endpoints and contracts, support `AbortSignal`, and validate response shapes where appropriate.

The query client is instantiated per provider. Queries have a 60-second stale time, do not refetch on window focus, and retry normalized network, timeout, and server errors at most twice. Mutations are not retried automatically. Shared query-key helpers support domain roots, filtered lists, and details.

Use TanStack Query for remote data, Zustand for shared UI state, URL parameters for shareable navigation state, and local React state for component interactions. Do not duplicate query data in Zustand. Forms can provide UI and validation independently of backend integration, but unavailable submission must be clear and must never simulate a successful save.

## Authentication and authorization

`src/lib/auth/session.ts` defines a server-only `SessionAdapter` interface and a `requirePermission` helper. `src/lib/auth/authorization.ts` provides an internal `AdminSession` model and permission checks that deny absent, invalid, or expired sessions. These utilities are not connected to a session backend. The dashboard server layout exposes public synthetic UI fixtures. This does not establish a session. Real protected data and actions must remain unavailable until a verified session adapter is implemented. Once connected, authenticated visitors to `/` or `/login` should be redirected to `/dashboard` using a verified server session.

The `/unauthorized` and `/forbidden` routes provide presentation states; they do not enforce HTTP authorization. Login, MFA verification/enrollment, and local cookie logout are connected. Invitation acceptance, password creation, and authenticator activation are connected. Password reset, invitation delivery, and general password changes remain preview-only.

Protected functionality requires a backend session adapter that verifies server-managed HttpOnly, Secure, SameSite cookies and maps authoritative permissions into the internal session model. Enforce authorization close to server data access and actions, with independent enforcement by backend APIs. UI visibility checks are supplemental. Never store sensitive tokens in localStorage.

Authentication handlers require same-origin JSON POSTs and reject cross-site requests. The session cookie is host-only, HttpOnly, SameSite=Lax, Path=/, Secure in production, and expires after seven days. Logout clears this browser cookie and query caches; no backend revocation endpoint was supplied. Protected-data session revalidation, authoritative permission mapping, and revocation handling remain prerequisites for enabling real administrative records or operations.

## Authentication UI

| Routes                                      | Interface                                                            |
| ------------------------------------------- | -------------------------------------------------------------------- |
| `/login`, `/login/verify`                   | Sign-in and authenticator-code entry                                 |
| `/accept-invite`                            | Verified invitation, password creation, and authenticator activation |
| `/accept-invite/password`                   | Password creation and confirmation                                   |
| `/accept-invite/authenticator`              | Authenticator enrollment layout and code entry                       |
| `/forgot-password`, `/forgot-password/sent` | Recovery request and delivery-status view                            |
| `/reset-password/verify`, `/reset-password` | Recovery code entry and password reset                               |

Forms support local email/password validation, password visibility, live password requirements, confirmation matching, and six-digit code entry with paste and keyboard navigation. Account setup steps link between UI views without saving or verifying data. The shared authentication layout uses the supplied SVG assets and hides the illustration panel on small screens. It occupies the dynamic viewport height: the header and illustration remain stationary while only the form panel scrolls.

Other backend-dependent actions remain disabled even when local fields are valid. The dashboard preview uses static UI fixtures; login submits to the supplied backend endpoint. The delivery-status view does not claim an email was sent. Login enrollment renders the backend-provided URI as a local QR code and offers the returned manual key. MFA verification establishes the HttpOnly session before navigating to the dashboard. Invitation enrollment is connected through the verified accept-invite flow. Password requirements are UI validation rules and must be reconciled with the backend policy during integration.

## Public UI preview

Run `npm run dev` locally or `npm run build` and `npm start` for a production build. All dashboard pages are accessible without authentication or deployment configuration. Sign In completes password and authenticator verification before navigating to the dashboard. Fixtures use fictional identities, non-deliverable `example.invalid` emails, non-dialable phone labels, and fictional addresses.

The Overview includes quick search, operational metrics, transaction/job/customer donut charts, a revenue trend, quick actions, and trade totals. `src/features/dashboard/fixtures/overviewFixtures.ts` owns the static presentation values. These are not API responses or live records. The job category sum differs from the supplied center total by 10; the visual reference values are retained. Intermediate revenue trend points are approximate presentation values. Search reports that its service is unavailable; date selection updates only the control, not the fixtures. Unimplemented destinations and administrative actions are disabled. “Sign out” leaves the preview for sign-in without claiming to revoke a session.

Routes are centralized in `src/constants/routes.ts`, including typed route values and an encoded dynamic-path builder. Feature services and query hooks remain reserved for actual backend integration; there are no invented dashboard endpoints.

The responsive shell retains a fixed header and an independently scrolling content region, with a Radix navigation drawer on narrower screens. Charts load dynamically with local skeletons. Initial cards use 280ms opacity/transform entrances staggered by 50ms; charts animate once over 550–600ms. All entrance/drawer/chart motion is disabled for reduced-motion preferences. CSS keyframes in globals.css supply the scoped entrance and Radix mount/unmount animations that transition utilities alone cannot express.

## Jobs and Materials

`/jobs` provides five job metrics and a nine-row listing with applicant counts, expert references, customer links, status filtering, search, and local pagination. `/materials` provides the Product Catalog; `/materials/orders` provides Orders. Both share five materials metrics, persistent route-based section links, and search, filtering, and pagination. Orders support combined delivery and payment filters.

These screens use typed presentation fixtures in `features/jobs` and `features/materials`, with nine reference records and one explicitly labelled additional sample per collection. Metric totals are design values, not counts of downloaded records. Product image assets are not available; labelled image placeholders are shown. All administrative mutations remain unavailable pending backend contracts. Authenticated jobs and materials reads are documented in the integration sections below; unsupported operations remain unavailable.

Shared `DataTable`, `TableToolbar`, `SummaryMetrics`, `Pagination`, `RecordActions`, `RecordStatus`, and `ManagementSkeleton` components provide the common presentation. `hooks/useFixtureTable` owns local URL state; feature hooks select and filter domain fixtures. Confirmed API services and TanStack Query hooks will belong to each feature when integration contracts are available. Protected backend data must never use the static preview access policy.

## Administrative operations

Development previews include `/payments`, `/support`, `/reports`, `/settings`, and `/settings/permissions`. Payments and Support use domain-owned typed fixtures, local URL-backed search, filters, pagination, and disabled backend operations. Ticket elapsed times are fixed samples, not live countdowns or operational SLAs.

Reports owns six independent synthetic analytics charts: churn, acquisition, job success, daily active users, material sales, and subscription plan performance. Overview fixtures remain unchanged. Report periods are URL-backed presentation filters; they do not retrieve or recalculate data. The average job success metric (79%) is separate from the completed share (82%) shown in its distribution.

Settings has route-aware Platform Configuration and User Permissions tabs. Platform fields support validated local drafts and cancellation; saving is unavailable. Subscription cards reuse the shared plan carousel. Spotlight candidates permit one local selection per category, with search and category filters; publishing is unavailable. The roles table uses typed presentation permission keys and local search, status filters, and pagination. These role fixtures never grant authorization, and invitations and role mutations remain unavailable.

These modules define no backend services, API responses, or successful mutations. Integrate only supplied backend contracts in feature-owned services and query hooks, with server authentication and backend authorization before exposing protected data or operations.

## Customer Management UI

The static dashboard preview also includes Customer Management. `/customers` displays the list; `/customers/[customerId]` displays a selected customer's details. Profile sections use `/customers/[customerId]/services`, `/jobs`, `/listed-items`, `/orders`, `/sales`, `/transactions`, and `/subscriptions`. Use `CUSTOMER_ROUTES` from `src/constants/routes.ts` to build these paths from the selected ID. Unknown IDs and tabs return not-found states. Customer routes expose sample data only; real customer data and mutations require server-validated authentication.

`src/features/customers` owns typed presentation fixtures, domain-specific table columns, URL-state schemas, fixture-filtering helpers, UI hooks, and customer components. The shared details route layout renders the profile, wallet, actions, and navigation once across all eight sections. Shared `DataTable`, `Pagination`, `DetailField`, and `StatusBadge` components provide reusable interface structure without coupling table rows to a domain.

Search, status filters, and pagination operate on local sample records and persist in URL parameters. Twelve customer fixtures support two pages; the displayed 165,162 total is a design fixture, not a loaded dataset. Additional customer/job records are explicitly synthetic pagination samples. This client pagination is for fixtures only; real datasets require feature services and dedicated TanStack Query hooks with server-managed pagination. No customer backend endpoints, API contracts, or services are implemented.

The selected customer's ID is retained in all profile routes. Only the primary sample profile has supplied activity records; other profiles show their own information and honest empty states. Service categories, keyboard-operated galleries, copy controls, and subscription plan browsing are local interactions. Portraits, product thumbnails, service images, and supporting documents use labelled placeholders because the corresponding image assets are not included. Certificate, membership, insurance, and plan information is static presentation data, not verification evidence.

Create/edit, messaging, password resets, suspension, wallet changes, and unavailable activity destinations remain disabled. Receipt and print controls do not generate or download documents. Tables scroll horizontally inside labelled focusable regions; the profile navigation and plan cards also support local horizontal scrolling without widening the document. Skeletons and empty states are scoped to customer content.

## Available scripts

| Command                | Purpose                                            |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Start the development server                       |
| `npm run typecheck`    | Generate Next.js route types and check TypeScript  |
| `npm run lint`         | Run ESLint with zero warnings allowed              |
| `npm run format`       | Format the repository with Prettier                |
| `npm run format:check` | Check formatting                                   |
| `npm test`             | Run unit and component tests                       |
| `npm run test:watch`   | Run Vitest interactively                           |
| `npm run test:e2e`     | Run Playwright against a production server         |
| `npm run build`        | Create the production build                        |
| `npm run build:demo`   | Alias for the standard public fixture build        |
| `npm run start:demo`   | Alias for the standard server                      |
| `npm start`            | Serve the production build                         |
| `npm run check`        | Run types, lint, formatting, unit tests, and build |

## Testing

Vitest uses jsdom and React Testing Library. Tests are colocated under `src/` and cover permission checks, environment validation, API configuration and error handling, query policy and cache isolation, button behavior, authentication form validation, password controls, illustration variants, and OTP interactions.

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

Playwright starts a production server on `127.0.0.1:4317`. Tests cover intercepted login submissions and public dashboard access, all dashboard sections, responsive layouts, form validation, keyboard navigation, reduced motion, and blocked administrative requests. Keep that port available. `npm run check` does not run Playwright.

## Build and deployment

```sh
npm ci
npm run build
npm start
```

Set public environment values before building. `npm start` serves the generated build using the standard Next.js server. No hosting-provider configuration or deployment pipeline is included in this repository.

`next.config.ts` disables the framework identification header and configures MIME-sniffing protection, frame denial, referrer policy, and restrictions on camera, microphone, and geolocation. These headers supplement application and backend authorization. Connect and enforce production authentication before exposing protected administrative data or actions.

## Vercel deployment

Use the Next.js framework preset, Node.js 24.x, install command `npm ci`, build command `npm run build`, and the default output directory. No project/team IDs, hostname allowlists, OIDC configuration, or preview flags are required. Existing values for those retired settings are ignored and may be removed from Vercel. `npm run build:demo` and `npm run start:demo` remain aliases for the normal commands.

All deployments expose the same public synthetic fixture dashboard. Sign In submits entered credentials to the configured backend; it establishes an HttpOnly session only after successful MFA verification. Direct dashboard routes and refreshes work without deployment restrictions. The persistent Demo Mode badge identifies the interface as a demonstration. Administrative transport other than the explicit same-origin authentication and identity handlers, server-action POSTs, and exports remains blocked; backend-dependent controls remain disabled. CSP restricts production browser connections to the frontend origin; server routes contact the configured backend. Integrate real server authentication and backend authorization before enabling private records or administrative operations.

### Job details

`/jobs/[jobId]` presents job details and milestones. `/jobs/[jobId]/applicants`, `/invoices`, and `/payments` provide applicant inspection, invoice cards, and payment records. Build links with `JOB_ROUTES`. The listing's View action opens the selected record; unknown IDs return a not-found page.

Applicant selection, search, experience/status filters, local pagination, milestone links, and image-placeholder navigation work locally. The featured synthetic furniture job includes six applicants, three milestones, four invoices, and three payments; other records show empty activity states. Totals are derived from these records. Job and expert photographs and attachment files have not been supplied, so labelled placeholders replace media and downloads are disabled.

Available job dialogs depend on status: draft/in-review removal, listed approval/rejection, active pause/cancel, paused resume, overdue cancellation, and completed recurring conversion. Reason and recurring-schedule drafts use React Hook Form and Zod. Confirmations remain disabled; opening or completing a draft never changes a job or triggers a backend request. Dialogs support keyboard focus trapping, Escape dismissal, and focus restoration.

### Material order details

`/materials/orders/[orderId]` shows the selected synthetic order, merchant and buyer links, payment/delivery labels, product information, media placeholders, review distribution, and searchable sample comments. Use `MATERIAL_ROUTES.order` for order links and `MATERIAL_ROUTES.stock` for the catalog filtered by the selected product ID. Unknown orders return a not-found page.

Description/specification selection and comment search persist in the URL. Quantities are read-only; order totals use the existing unit price multiplied by the selected quantity. Review totals and average ratings derive from the sample distribution. Detailed review samples are available for the cement order; other orders show empty review states.

The return dialog supports a validated reason draft, cancellation, Escape dismissal, and focus restoration. Submission, review voting, quantity changes, and attachment downloads remain unavailable. No backend action or successful return is simulated. Shared `ProfileSummaryCard` and `MediaGallery` components provide the existing Jobs and Materials presentation patterns without cross-feature imports.

### Material listing details

`/materials/listings/[productId]` displays the selected catalog product, unit price, stock, sales count, category, synthetic location, merchant, and listing status. `MATERIAL_ROUTES.listing` builds its URL; `MATERIAL_ROUTES.productOrders` opens the separate `/materials/listings/[productId]/orders` page, scoped by product ID. This page reuses the orders table and metrics, replacing the Product Catalog tab with Product Info linking back to the selected listing. `/materials/orders` retains all orders and its Product Catalog tab. Catalog View links retain the selected product identity; unknown products return a not-found page.

Listing and order details reuse the product information tabs, review summaries, comment search, gallery placeholders, and accessible action-dialog presentation. De-List Item opens a validated reason draft with cancellation and keyboard dismissal. Submission remains disabled and does not change stock or listing status. Product photographs and attachment files remain unavailable.

### Payment transaction details

`/payments/[paymentId]` displays the selected synthetic transaction in a standalone, viewport-constrained receipt view. Payment View links and row menus use `PAYMENT_ROUTES.details`. Direct links and refreshes work; unknown IDs return a not-found page. Back, Close, and Escape return to Payments without changing a record or creating a session.

Credit/debit visuals derive from direction; pending, successful, and failed indicators derive independently from status. Successful details use the display label Completed; pending/failed records do not claim funds were received or sent. Dates, amounts, methods, counterparties, and IDs retain the selected fixture values. The labelled additional pagination sample includes a successful credit to cover that state. Copy ID works locally. PDF downloads remain disabled because verified receipt files and backend contracts have not been supplied. The Demo Mode indicator and administrative network restrictions remain in effect.

### Support ticket details

`/support/[ticketId]` displays the selected synthetic ticket, summary, priority, assignee, static queue time, admin notes, attachment placeholders, and conversation. Support View links and row menus use `SUPPORT_ROUTES.details`; unknown IDs return a not-found page. The featured wallet ticket has five fictional messages and six attachment placeholders. Other tickets show empty conversation states rather than borrowing this history.

Conversation search and sender filtering persist in the URL. Attachment controls browse placeholders only. Reply, escalation, and resolution drafts use React Hook Form and Zod; opening dialogs or editing drafts never sends a message or updates ticket records. Dialogs support keyboard dismissal, focus trapping, and focus restoration. All confirmations, uploads, and message sending remain disabled until backend integration; resolved samples also disable the reply draft and resolution trigger. Drafts are discarded on dismissal or navigation, and elapsed times never count down.

### Shared calendar controls

Use `components/ui/Calendar` as the calendar primitive and `components/molecules/DatePicker` or `DateRangePicker` for date entry. Reports custom ranges and recurring-job schedules use these controls. Do not introduce separate native date pickers or alternate calendar styles. Dates use validated `YYYY-MM-DD` strings; date arithmetic and display use UTC to avoid timezone shifts.

The calendar uses Monday-first weeks, month/year selectors, green selected dates, and a light range highlight. Arrow keys move by day/week, Home/End move within a week, Page Up/Down change months, and Shift+Page Up/Down change years. Pickers support Escape dismissal and focus restoration; range changes apply only after confirmation. Report custom dates persist in the URL and remain presentation-only filters.

### Profile, account navigation, and administrative drafts

`/profile` displays the shared Demo Operator persona and 15 fictional activity records using reserved `.test` email and TEST-NET addresses. The sidebar profile links here; the navbar avatar opens a keyboard-accessible menu with Profile, Change Password, and Sign Out. `/profile/change-password` provides visibility controls, password requirements, and local validation; submission remains disabled. Activity dates use the shared calendar and filter sample records locally.

Sign Out requires confirmation, clears the local HttpOnly session cookie and query caches, and navigates back to Login. Backend token revocation is not implemented because no revocation endpoint was supplied.

Reports includes an Export Reports dialog with report/date/format drafts. User Permissions and Profile open the same Invite New Admin form. Subscription Settings opens a pricing editor for Basic, Silver, Gold, and Platinum. Customer details include temporary/permanent suspension drafts with a reason and optional context. All download, invitation, password, pricing, and suspension confirmations remain disabled until supplied backend contracts and authorization are integrated. Draft edits do not update fixtures or simulate successful actions.

### Admin login and MFA

The login screen submits credentials through the same-origin login handler.
Zod validates both backend responses: `mfaRequired` opens normal verification;
`mfaEnrollmentRequired` opens authenticator enrollment. The enrollment QR is
rendered locally with `react-qr-code`, using the complete backend URI unchanged.
A manual key and copy action are also available. Normal login never renders an
authenticator secret or QR code.

TanStack Query owns the in-memory MFA state. Challenge and enrollment UI flows
expire after five and fifteen minutes respectively; refresh, leaving the screen,
returning to credentials, and successful verification clear the details. Codes
stay strings, including leading zeroes. Mutations never retry automatically.
Duplicate submissions are disabled, cancellation stays quiet, errors are safe,
and Sonner supplies feedback. Expired or invalid challenges return to sign-in.
Repeated invalid codes show guidance to enable automatic device date and time.

Thin route handlers delegate to feature-owned server services:

| Browser handler                              | Confirmed backend request                       |
| -------------------------------------------- | ----------------------------------------------- |
| `POST /api/admin-auth/login`                 | `POST /admin/login`                             |
| `POST /api/admin-auth/verify`, mode `login`  | `POST /admin/login/mfa`                         |
| `POST /api/admin-auth/verify`, mode `enroll` | `POST /admin/login/mfa/enroll`                  |
| `POST /api/admin-auth/logout`                | Clears the local cookie; no upstream revocation |

Only a validated successful MFA response for an active, MFA-enabled admin sets
the seven-day `emilist_admin_token` HttpOnly cookie. The bearer token is stripped
from browser JSON. Server requests are bounded, uncached, and do not follow
redirects; request bodies, origins, modes, and response schemas are validated.
Access tokens, passwords, MFA codes, and setup secrets never go to localStorage,
sessionStorage, URLs, logs, external QR services, or fixture data. Incoming
invitation tokens are removed from the address bar after verification. The final admin response is not used to infer
permissions or enable protected operations.

The dashboard remains a public synthetic fixture preview in all environments,
including after sign-in. Its data and profile page remain fixtures. After login, the header and sidebar
identity come from the validated current-user endpoint. A server-validated session adapter and backend authorization are still
required before enabling private records or administrative operations.
Invitation onboarding uses its own verified endpoints and token purpose.
Password reset remains preview-only; login endpoints are never reused for reset
tokens.

### Accepting an administrator invitation

Open the supplied `/accept-invite?token=...&fullName=...&email=...&role=...&invitedBy=...`
link. Query parameters are decoded once, preserving literal plus signs in email
addresses. Full name, role, and inviter are bounded display hints, never
permissions. Backend invitation inspection verifies the token and supplies the
authoritative email before Proceed becomes available. Invalid, missing, or
expired tokens cannot create passwords or activate an account.

On successful inspection, the server stores the invitation token in a host-only,
HttpOnly, SameSite=Lax cookie (Secure in production), bounded by the returned
expiry and the confirmed 48-hour invitation lifetime. A non-secret flow ID
binds password, setup, and activation requests to that invitation, so a stale
tab cannot act on a different invitation cookie. The browser removes the
token from the URL and retains the display parameters. Refreshing inspects the
cookie again; the backend's `nextStep` determines whether to create a password
or resume authenticator setup. The old direct password/authenticator routes
remain UI previews; the connected workflow stays on `/accept-invite`.

| Browser handler                            | Backend request, relative to `EMILIST_API_URL`  |
| ------------------------------------------ | ----------------------------------------------- |
| `POST /api/admin-auth/invitation`          | `GET /admin/onboarding/invitation/{token}`      |
| `GET /api/admin-auth/invitation`           | Same inspection using the private cookie        |
| `POST /api/admin-auth/invitation/password` | `POST /admin/onboarding/password`               |
| `POST /api/admin-auth/invitation/setup`    | `POST /admin/onboarding/authenticator/setup`    |
| `POST /api/admin-auth/invitation/activate` | `POST /admin/onboarding/authenticator/activate` |

The backend base already includes `/api/v1`; the endpoint paths do not repeat
that prefix. Password creation sends the verified invitation token, password,
and confirmation upstream, then displays the returned authenticator URI locally
as a QR code and offers the manual key. Password rules require at least twelve
characters, mixed case, a number, a symbol, and matching confirmation. Backend
password-history validation remains authoritative. Activation sends the same
invitation token with the six-digit string code, validates the final admin
response, sets the seven-day HttpOnly session cookie, clears the invitation
cookie and setup state, and opens the synthetic dashboard. Neither the final
access token nor the private invitation cookie value is returned in browser
JSON. TanStack Query owns remote state; mutations do not retry automatically,
duplicate submissions are disabled, and Sonner reports real results and errors.

### Current-user session and identity

The session token remains in the server-managed `emilist_admin_token` HttpOnly,
Secure-in-production, SameSite=Lax cookie. No browser cookie library is needed.
`GET /api/admin-auth/current-user` reads this cookie server-side and forwards
`Authorization: Bearer ...` to the supplied `GET /admin/current-user` endpoint.
The backend validates the session on each request. Missing sessions and
confirmed backend 401 responses clear the cookie and return a safe 401;
malformed profile responses fail closed. Responses use `private, no-store`.
The browser never receives the token in JSON or JavaScript-accessible storage.

**Contract limitation:** a current-user response sample has not yet been
supplied. The provisional adapter in
`src/features/auth/schemas/currentUserSchema.ts` validates the previously supplied
MFA admin fields and accepts either `data.admin` or direct `data` envelopes.
Unexpected shapes show a recoverable profile error; they never create a user
or grant permissions. Tighten this adapter when the actual response is supplied.

TanStack Query owns the single current-user request, freshness, cancellation,
focus/reconnect revalidation, and bounded transient retries. Per the requested
identity-store design, the validated user is copied into a provider-scoped,
non-persisted Zustand store. Other client components can consume
`useCurrentUserStore` within `AppProviders`. This is an intentional identity UI
snapshot, not a second request/cache implementation. No token is stored there,
and mutating the snapshot cannot mutate Query's cached object. Logout,
successful account changes, confirmed session expiry, and leaving the workspace
clear the snapshot. Session rejection also cancels and clears queries marked
`meta.private`, while preserving public fixture queries.

The header and sidebar use localized avatar/name skeletons during initial
loading. Background refresh retains the verified name and shows a small status
indicator. Recoverable errors provide a local retry action; a confirmed 401
returns to sign-in with one toast. Ordinary errors and other features' 401s do
not trigger a blanket redirect. Anonymous users still see the public synthetic
preview without a current-user request. Cookie presence only starts validation;
it never establishes identity or grants access.

Page transitions keep the shell visible and use content-shaped skeletons.
Specific fallbacks cover Overview, customer details and activity/subscription
views, permissions tables, and the password form, alongside the existing
feature-owned route skeletons. Shared dashboard components accept identity UI
slots and do not import authentication services or hooks. Other dashboard
records remain synthetic and administrative operations remain disabled.

### Header identity, date, and long addresses

The logo badge displays Admin only after the current-user response is validated.
An account being checked or unavailable displays Account; anonymous fixture
previews retain Demo Mode. This badge does not grant administrative permissions.
Existing content notices continue to identify synthetic records.

The header uses the actual calendar date in Africa/Lagos, not the Overview
fixture date. Its semantic `time` element includes an ISO date. A shared UI hook
updates at minute boundaries, including midnight, and when a background tab is
focused or becomes visible again. It preserves the server-rendered date during
hydration and does not refetch business data.

Long sidebar emails remain single-line ellipses within the available width. The
full address stays in the DOM, is exposed on hover and as the profile link's
accessible description, and wraps in the account dropdown for mobile users.
No characters are removed from the stored address.

### Jobs list integration

Authenticated visits to `/jobs` load the supplied `GET /admin/jobs` endpoint through
`GET /api/admin/jobs`. Anonymous visits retain the synthetic preview. The route
passes the HttpOnly session cookie as a server-only bearer token; the backend
validates authentication and jobs authorization on each request. No browser bearer
token or local role inference is used. This jobs read is an explicit exception to
the public fixture transport restrictions; other jobs operations remain disabled.

Feature-owned services, request-filter schemas, and TanStack Query implement server pagination,
search, and status filtering. `page`, `limit`, `search`, and `status` live in the URL.
The supplied response maps `id`, `title`, `createdAt`, nested `postedBy`,
`duration`, `budget`/`currency`, `applicants`, nested `expert`, and `status`.
Pagination uses `page`, `limit`, `total`, and `pages`. Null duration/expert fields
remain unavailable, and zero applicants remain visible. `isListed` does not
override job status. Status choices include the supplied examples and returned
records; a complete status enum has not been supplied. Live rows do not
link to fixture detail pages. Initial loading uses a jobs-shaped skeleton;
background refresh, empty results, retryable errors, and authorization failures
have localized feedback. Requests are cancellable, bounded, uncached, and strictly
limited to the documented GET endpoint. Successful JSON responses pass through unchanged.

### Materials product catalog integration

Authenticated `/materials` visits use `GET /admin/materials/products` through the
same-origin `GET /api/admin/materials/products` handler. The private HttpOnly cookie
is forwarded only as a server-side bearer token; the backend independently checks
authentication and access. Anonymous visits retain the catalog fixtures. Orders,
product details, and mutations have not been connected by this integration.

Feature-owned services, request-filter validation, and TanStack Query own the request and
cache. URL parameters own `page`, `limit`, `search`, `status`, `category`, and
`merchantId`; category and merchant drafts apply together with inline merchant-ID
validation. Pagination and filtering run on the backend. Initial loading uses a
catalog-shaped toolbar, table rows, and pagination skeleton. Refetch, empty, error,
and authorization states stay localized.

The product table maps the supplied live response: `id`, `listedAt`, `name`,
merchant first/last names, category name, `price`, `currency`, `priceMetric`, `stock`,
`quantityMetric`, `quantitySold`, and `status`. Pagination reads `page`, `total`,
and `pages` from `data.pagination`; `limit` remains the request page size. Pending
and listed filters use lowercase backend values. Zero stock and sales values are
preserved. Missing fields display as unavailable without rejecting the response.
Merchant names and live products do not link to synthetic detail records.

Product images use Next.js image optimization with the two supplied Cloudinary
upload accounts configured in `src/config/materialProductImages.ts`. The browser
loads same-origin optimized images, preserving the existing CSP. Missing,
unsupported, or failed images show the existing labelled placeholder. No new
image dependency is required. Other upload accounts require updating the allowlist.
The pasted response's personal details are not stored in application or test fixtures.

### Temporary collection response handling

Jobs and Products response-schema validation is disabled in both server handlers
and browser services while the backend response contracts are unknown. Successful
JSON bodies and HTTP success status codes pass through unchanged. Authentication,
request-filter validation, timeouts, cancellation, and safe upstream-error handling
remain in place. No response payloads are logged.

The tables use defensive presentation checks to render supplied response fields.
Missing or invalid display fields show unavailable values; missing pagination
hides the pagination controls. Unrecognized collection shapes show a mapping-pending
notice rather than pretending to be empty or producing a schema-related 502.
The raw response remains inspectable in the authenticated browser Network panel.
Confirm actual response fields before extending the table mappings.

### Catalog navigation and row actions

Live product names and View Info open `/materials/listings/[productId]`.
Signed-in visits request the documented `GET /admin/materials/products/{productId}/details`
through an exact same-origin GET handler. Product details map directly from `data`,
including stock, images, merchant identity, description, and independent product and
merchant ratings. Detail visits and refreshes do not request the product catalog.
HTML descriptions render as safe plain text. Zero ratings and empty review arrays
remain empty; populated review item mapping awaits a confirmed example.
Unknown fields show unavailable information. Response-schema rejection remains
disabled. Anonymous fixture product pages retain their existing behavior.

Merchant names and View Merchant open `/customers/[merchantId]`. Live merchant
summaries use the supplied nested merchant fields and refetch via the confirmed
product-list `merchantId` filter. They show the merchant ID, name, email, and reference
when supplied; they do not invent customer tabs, ratings, or profile history.

The three-dot menu includes List Product for pending records or Delist Product for
listed records. These mutation choices are visibly disabled: no listing endpoint
is documented, and the delist documentation supplies only a generic body schema
and example response rather than a confirmed integration contract. No product is
listed or delisted, and no successful mutation is simulated. The catalog skeleton
includes the action column. Existing fixture detail pages and unrelated work remain.

The live row menu renders in a portal so horizontal table overflow cannot clip it.
Its inline viewport coordinates are necessary for this placement; utilities handle
all visual styling. Outside clicks, scrolling, resize, and Escape close the menu,
with Escape restoring trigger focus. Existing fixture menus retain their placement.

### Materials listing and order reference screens

Live Product Info now uses the reference listing layout: top navigation/actions,
listing identity, price/stock, attributes, a wide gallery, merchant summary,
description/specification tabs, and a separate reviews/rating/comments column.
Known catalog fields populate the screen. Location, brand, attachments, descriptions,
specifications, review counts, merchant rating, and comments remain explicitly
unavailable until the details response is supplied. No screenshot content or counts
are treated as operational data. Gallery images use only supplied allowlisted URLs;
missing and failed images have a labelled fallback.

Product Info calls `GET /admin/materials/products/{productId}/details` through the
existing same-origin handler with `page`, `limit`, and `search`. Comment search lives
in the URL, resets the page, and refetches this endpoint. Response-schema rejection
remains disabled. The details layout has a matching two-column skeleton and a
localized refetch/error state.

The existing Orders list and order-detail preview pages retain the other reference
layouts: summary cards, table/tabs, product and identity links, pagination, order
identity, merchant/buyer cards, gallery, product information, and reviews. They
remain labelled synthetic previews because orders endpoints and response contracts
have not been supplied. Returns, de-listing, voting, downloads, and quantity changes
remain unavailable. Product names in the preview tables now link to listing info.

Table presentation notes have been removed from Customers, Jobs, Materials,
Payments, User Permissions, and the Reports toolbar. Table counts, accessible
captions, pagination, loading/refetch indicators, empty states, and recoverable
errors remain. Integration limitations remain documented here and beside unavailable
actions rather than repeated as descriptions above the tables.

### Shared Materials detail composition

`MaterialDetailLayout` owns the shared back/related-action toolbar, content card,
responsive content/sidebar grid, and feedback slot for live product info, listing
previews, and order previews. `MaterialDetailHeader` owns listing/order identity,
copy controls, dates, price, and a secondary slot for stock or order quantity.
`MaterialListingAttributes` owns the repeated listing fields. Screens compose these
components with their domain-specific content instead of duplicating layouts.

Listing status colors live in `MaterialProductStatus`: listed is green and pending
is yellow. Live and preview merchant summaries reuse `ProfileSummaryCard`; live
profiles explicitly hide unavailable ratings and can link the merchant name without
requiring a username. Reviews, product information tabs, table controls, and data
services remain shared. Product info still uses the supplied details endpoint with
page/limit/search, and response-schema rejection remains disabled. Orders remain
preview data pending supplied endpoints. Removed table descriptions stay removed.

### Material summary integration

The signed-in products page requests `GET /admin/materials/summary` through
`/api/admin/materials/summary`, using the existing session transport and API base URL.
Summary period and custom dates are URL state, independent of catalog filters.
The default is 30d; complete ISO date intervals override range. The response is
passed through without schema rejection and held in TanStack Query. Card values use `data.activeListings`, `newOrders`, `deliveriesInProgress`,
`returnedOrders`, and `cancelledOrders`. Change badges use each matching
`data.changes` entry’s `percentageChange`, independently of its period counts.
Zero totals and percentage changes are preserved; missing values show —.
Increases in returns/cancellations are red; decreases are green. Loading skeletons and retry are implemented.

### Job summary integration

Signed-in `/jobs` requests `GET /admin/jobs/summary` through the same-origin
`/api/admin/jobs/summary` handler, sharing the jobs session transport and API base
URL. No query filters are forwarded because none are supplied for this endpoint.
The five summary cards have matching loading skeletons, independent retry, and
background-refresh feedback. Response JSON is preserved without schema rejection
and cached by TanStack Query; card totals map `data.active`, `applicants`, `overdue`, `paused`, and `completed`.
`data.total` counts all jobs and is not used as the active total. Missing fields show —,
and zero totals are preserved. Anonymous fixture metrics retain their existing behavior.

Live job row dropdowns offer View plus disabled status-dependent mutations:
pending offers List/Cancel, listed offers Delist/Cancel, other nonterminal statuses
offer Cancel, and cancelled/completed jobs offer only View. View and job titles navigate to `/jobs/[jobId]`. The live detail page requests
`GET /admin/jobs/{jobId}/details` through the same-origin authenticated handler.
It uses the reference layout, shape-matched skeletons, retry, and the supplied
detail response mapping described below. Missing fields remain unavailable. Confirmed list fields may be reused
from this provider’s query cache on navigation; direct refresh never fetches the
jobs list as a fallback. Other job tabs show unavailable states until their
endpoints are supplied. Fixture reference screens remain independent.
Mutation endpoints are not supplied; no changes or success feedback are simulated.

### Live job details and applicants

Job Details maps the supplied direct `data` object: owner, accepted application’s
expert, display budget, nullable duration, address, experience level, description,
applicant count, and milestone timeframes, amounts, status and payment status.
Available actions determine visible disabled buttons; mutations remain unconnected.
Review references do not establish a rating. Empty job media and file arrays stay
empty; populated job image/file item formats remain unconfirmed. Product and job
galleries reuse the shared RemoteImageGallery and public upload URL allowlist.

The Applicants tab calls `GET /admin/jobs/{jobId}/applicants` through the existing
session transport. Only page, limit and status are forwarded; filters live in the
URL and status/limit changes reset pagination. JSON passes through without schema
rejection. Applicant cards, ratings, business galleries, hired identity and pagination map
the supplied `data.applications` response. Selection lives in the `applicant` URL
parameter. The tabs toolbar contains the search bar and collapsible filters; search
filters only the current loaded page without forwarding an unsupported parameter. Each job tab has its own layout-shaped
route-loading skeleton; Applicants also uses its skeleton during the initial query.
Invoices and Payments are connected as described below. Neither tab displays fabricated operational data.

Job tab transitions reuse the shared entrance animation and respect reduced motion.
Applicant counts use singular/plural labels; live Pause buttons use the existing
reference green styling. Unsupplied experience years, completed-job counts, verified
status, and online presence are not inferred from the applicant response.

### Live job invoice endpoint

The Invoices tab requests `GET /admin/jobs/{jobId}/invoices` through the same-origin
session handler and centralized Axios client. No query filters are forwarded.
TanStack Query caches each job’s invoice response separately and passes cancellation
through the service. Successful JSON is preserved without response-schema rejection.
The tab uses its invoice-card skeleton, safe authorization errors, retry, and
background-refresh feedback. Invoice cards map the supplied `data.invoices` fields; sidebar totals use `data.log`
and `data.totalPayable`. Null due dates and absent billed-to/paid-date fields remain
unavailable. Per-invoice totals are not inferred from subtotals. The aggregate
payable amount has no supplied currency, so it displays as a formatted number.
Live invoice downloads use the supplied PDF endpoint described below; fixture downloads remain disabled.

### Job invoice PDF downloads

Live invoice cards request `GET /admin/jobs/{jobId}/invoices/{invoiceId}/download`
through a same-origin authenticated streaming handler. The existing API base URL,
session token, bounded timeout and cancellation apply. Only GET is enabled; upstream
authorization remains authoritative. The handler uses private no-store PDF attachment
headers and a sanitized filename, without forwarding backend cookies or error details.
The browser checks the PDF signature before starting a Blob download and revokes its
object URL afterward. Buttons show Downloading, prevent duplicate clicks, and give
safe error feedback. Downloads do not retry automatically or simulate saved state.

### Live job payments endpoint

The Payments tab requests `GET /admin/jobs/{jobId}/payments` through the same-origin
session handler and centralized Axios client. No unsupported query filters are
forwarded. TanStack Query owns per-job caching, cancellation, and refresh. Successful
JSON is preserved without response-schema rejection. The payment-summary/table
skeleton matches the tab, with localized retry and authorization feedback. Payment rows map the supplied `data.payments` array, including recipient, currency,
status, and nullable reference. Completed/upcoming values use their supplied totals;
zeroes remain visible. Summary currency is displayed only when all returned rows
share one valid currency. Payment-log counts come directly from `data.log`;
unsupplied part-payment and total-payable values are not invented.

Payment receipt buttons request the supplied
`GET /admin/jobs/{jobId}/payments/{paymentId}/receipt` PDF endpoint. Invoice and
receipt downloads share the authenticated streaming handler, Blob/PDF validation,
sanitary filenames, pending/cancellation behavior, and error feedback. Receipts
download as `receipt-{paymentId}.pdf` and can be opened for printing. No payment
mutation, browser print popup, or successful payment state is simulated.

### Live material orders endpoint

Signed-in `/materials/orders` requests `GET /admin/materials/orders` through the
existing same-origin session transport and centralized Axios client. Supported
URL filters are page, limit, search, deliveryStatus and paymentStatus; changing
search or filters resets the page. Only documented request parameters are forwarded.
Successful JSON is preserved without response-schema rejection, and TanStack Query
owns caching, cancellation and refresh. The page reuses the confirmed material
summary endpoint rather than displaying synthetic metric values. Matching toolbar,
table-row and pagination skeletons, retry and authorization states are implemented.
Order rows map the supplied `data.orders` fields and `pagination.page/total/pages`.
Buyer and merchant names link to their profiles; known products link to product info.
Missing product, merchant, date and delivery fields remain unavailable. Sale prices
use the supplied sale total, not the unit price; no currency is invented because the
response omits it. View opens the supplied live order-detail endpoint with the selected product ID. Status filter values are entered without guessing backend enums.
The separate product-orders preview is unchanged: no product filter or endpoint
was supplied for live product-specific orders. Catalog/orders transport and table
skeletons share feature-owned implementations.

### Search interaction

All search inputs use the shared SearchInput molecule: table toolbars, comments,
spotlight candidates, and dashboard quick search. Typing stays local until 500 ms
after the last edit; Enter or the search icon submits immediately and cancels the
pending timer. Identical submissions are deduplicated, composition input waits
until completion, and unmounts or external URL changes cancel stale drafts.
Committed URL search and pagination behavior remain owned by the existing feature
hooks. URL writes merge the current location at submission time, preserving filters
changed while a search is pending. This does not enable backend search for fixture-only or unavailable services.

### Live material order details

View links open `/materials/orders/[orderId]?productId=...` and request
`GET /admin/materials/orders/{orderId}/details` through the existing authenticated
transport. Only productId, page, limit and search are forwarded. Search resets the
review page while preserving the selected product, and URL writes preserve current
filters. Response-schema rejection remains disabled. The page uses the shared
order-detail layout, skeleton, reviews, profile cards and media presentation. The supplied
detail response maps the selected product, gallery, description, merchant, buyer
photo and shipping address, ratings, payment and delivery status. Charged order
cost uses `totalAmount` (including discounts), with the supplied currency; product
unit price remains separate. The return modal uses the same mapped summary and
respects `canInitiateReturn`. Known fields may be reused from the current provider’s
order-list cache only when details are unavailable, matching order and product. A
refresh requests only details and never falls back to fetching all orders. Quantity changes remain unavailable. Returns use the confirmed mutation described below.

### Persistent materials summary

The authenticated materials summary is composed in the shared materials layout,
outside the catalog/orders route loading boundaries. Switching between those two
tabs preserves the mounted summary and its cached cards while each table loads.
Only summary period/custom-date parameters carry between tabs; table searches and
filters stay on their own pages. Summary skeletons represent initial loads or an
uncached period, while background refresh retains the cards with updating feedback.
Query cache freshness and authorization behavior are unchanged.

### Audited material order returns

Live order info opens the shared return modal and posts only `{ reason }` to
`POST /admin/materials/orders/{orderId}/returns`. The server requires a session,
same-origin JSON, a bounded body, a safe path identifier, and a nonempty reason;
backend authorization and return eligibility remain authoritative. HTTP success
acknowledges submission without inferring a refund amount or completed stock change.
The mutation never retries automatically. Pending submissions block duplicate clicks
and dismissal; confirmed submissions refresh orders, product stock and summary
caches. Ambiguous network/server results prevent resubmission until the order is
refreshed. Permission/conflict errors use safe inline feedback. Fixture returns and
de-listing remain disabled. No live financial mutation is performed by the tests.

### Payment summary request

Payments requests `GET /admin/payments/summary` through the authenticated same-origin
handler and centralized client. URL-backed range and currency filters preserve table
state. Currency options are NGN, GBP, USD and EUR; the initial selection is All/NGN. All omits `range` from both the page URL and
the upstream request, including after refresh.
The existing summary interval choices are used; the request accepts bounded range
strings because this endpoint's range enum has not been supplied. Initial loading
uses five card-shaped skeletons, with recoverable errors and query cancellation.
Successful JSON is passed through without response-schema rejection. Summary cards
map the supplied nested totals, counts and signed percentage changes. Escrow uses
active records, user balance uses wallet count, withdrawals use request count,
failed transactions show count and monetary value, and gross volume shows amount
and transaction count. Amounts use the response currency, preserving fractional
values and zeros; missing fields remain unavailable. Synthetic transaction rows
remain independent of the summary currency selection.

### Payments table request

The Payments page requests `GET /admin/payments` through the authenticated handler,
using the same server base URL and centralized browser client as other integrations.
It forwards only page, limit, search, status, type, paymentMethod, serviceType,
currency, startDate and endDate. URL-backed search is debounced or submitted with
Enter/the search icon. Applying filters resets pagination and preserves summary
range and currency. Date filters use the shared date range picker; no status/type
or method enum is assumed before a backend contract is supplied. A matching table
skeleton, safe authorization/errors and retry feedback are implemented. Successful
JSON is returned unchanged without schema rejection. The supplied `data.transactions` and `data.pagination` populate the table and
server pagination. Each amount uses its own response currency. The table defaults
to All currencies and omits `currency`; its NGN/GBP/USD/EUR selector resets the
page on change. Summary currency uses the separate `summaryCurrency` page parameter
(mapped to `currency` only for summary requests), so it cannot filter the table.
Counterparty names link to customer profiles when the supplied sender or receiver
uniquely matches the displayed name; ambiguous or missing identities remain text.
Transaction View uses the confirmed details endpoint and shared receipt layout.
The live listing never substitutes synthetic transactions.
Existing fixture transaction-detail screens remain independent.

### Withdrawal requests

Payments has URL-backed All Payments and Withdrawal Requests tabs. The summary
stays mounted while switching tabs. Withdrawals use the same authenticated transport
at `GET /admin/payments/withdrawals` and forward only page, limit, search, status,
currency, startDate and endDate. Search, currency, date controls, request cancellation,
skeletons and error handling reuse the payments workflow. Successful JSON passes
through unchanged; withdrawal rows map the supplied normalized transactions and pagination. Columns
include bank/account holder, linked requester, amount, payment method, status and
balances before/after. Pending requests offer View, Approve and Decline; other
statuses offer View only, with all actions visibly unavailable pending endpoints. Approval and decline are unavailable until mutation endpoints
are supplied. All Payments row menus contain connected View and Download as PDF actions. Payment filter dropdowns use the
supplied Completed/Failed/Pending statuses and observed DEBIT/CREDIT and
Card/BankTransfer values; unknown URL filter values are retained as selectable entries.

### Withdrawal decisions and transaction details

Transaction View opens an accessible dialog and requests
`GET /admin/payments/{id}/details`, using the response's internal `id`, never its
`transactionId` reference. The supplied detail response populates the shared receipt layout. Pending withdrawals offer
Approve/Decline reason forms. They post only `{ reason }` to the confirmed approval
or decline endpoint with that same internal ID. Server session, same-origin JSON,
identifier and reason checks apply; backend eligibility/authorization is authoritative.
No automatic mutation retry or optimistic balance change occurs. Pending actions
block duplicate submission and dismissal. Ambiguous results block another decision
until refresh. Successful acknowledgements refresh payments, withdrawals and summary;
no completed Paystack transfer or released funds are inferred. PDF uses the confirmed transaction PDF endpoint.

### Table action visibility

Shared table action columns are sticky on the right with opaque row backgrounds,
so action buttons remain reachable during horizontal scrolling. Shared action menus
render outside table overflow by default, open above either of the final two rows
or when viewport space below is limited, and stay within the viewport. Escape closes
the menu and restores trigger focus. Payment actions use this same menu primitive.

### Live transaction receipts

Transaction dialogs and fixture detail screens share the original receipt layout,
including credit/debit decoration and processing/success/failed presentation. The
live dialog maps the supplied direct details response by internal `id`; amounts,
status, description and participants come from details rather than stale list fields.
Transaction references remain display/copy values. PDF actions in the menu and receipt
use `GET /admin/payments/{id}/pdf`, authenticated on the server with safe attachment
headers and no cache. Browser downloads validate the PDF signature, prevent duplicate
clicks, support cancellation, and show safe error feedback. No local receipt is fabricated.

### Customer summary request

Customer cards request `GET /admin/customers/summary` through the same authenticated
server transport and centralized client. No table filters or invented query parameters
are forwarded. The five card labels cover active customers, pending KYC, inactive
customers, experts and merchants. Matching initial skeletons, cached background-refresh
feedback and recoverable errors are implemented. Successful JSON passes through
without response-schema rejection; the supplied `activeCustomers`, `pendingKyc`, `inactiveCustomers`, `experts` and
`merchants` populate cards, preserving zero totals. `totalCustomers` supplies the
customer count using the same query. Missing or invalid fields remain unavailable. Customer table rows remain the existing fixture presentation.

### Customer list request

The customer listing uses `GET /admin/customers` through the authenticated centralized
transport, forwarding only page, limit, search, status, kyc, type and profileComplete.
Search is debounced and supports Enter/search-icon submission. URL-backed filters
reset the page and preserve other current filters; no backend enum is assumed.
The summary retains its independent query. Table-shaped loading, safe errors and
retry are provided. Successful JSON passes through without response-schema rejection.
Customer row and pagination mapping await the response example; this listing does
not substitute fixtures. Existing fixture customer detail screens remain independent.

The supplied customer list response maps `data.customers` and the direct
`page`, `total`, and `totalPages` pagination fields. Names and username/user-ID labels
link to customer profiles. Missing names remain unavailable; a unique ID is shown
separately when username is absent. Phone country codes, addresses, profile completion
and statuses use supplied fields. The Create new customer button retains its original
green styling and remains disabled until a creation endpoint is supplied.

Customer table Status uses All, Active, Inactive and Suspended options. Profile
complete uses All, Complete (`true`) and Incomplete (`false`). KYC is removed from
the table controls and is ignored by the listing query, including older KYC URLs;
updating table filters clears that URL parameter.

### Live customer User Details

The first customer detail tab requests `GET /admin/customers/{customerId}/details`
through the authenticated transport. It reuses the original customer profile header,
wallet section, tabs and User Details field grid instead of the materials merchant
placeholder. Unknown successful JSON is preserved without schema rejection; field
mapping awaits the supplied response example. Direct visits and refreshes request
only details without a customer-list fallback. Account and wallet mutations remain
disabled. Other customer tabs retain their existing integration requirements.

The supplied direct customer detail object now populates the original header and
User Details grid: names, email, unique ID, date joined, languages, address and
location, phone numbers, profile completion and account status. Null values stay
unavailable; absent username is not invented from the user ID. Safe supplied photos
use the approved upload host with initials on missing/failed images. Verification
uses `isVerified`; no wallet balance or professional categories are inferred from
this response. Biography is rendered as text, never executable HTML.

### Customer services request

Live customer Services requests `GET /admin/customers/{customerId}/services` using
the same authenticated transport and shared server profile-request handler. The
original profile header and tabs are retained, with the existing service-shaped
skeleton, recoverable errors and retry. Successful JSON passes through unchanged;
service profiles, credentials, gallery and metrics mapping await the response example.
No synthetic service/verification records are shown for live customers. Fixture
customer service screens remain available for their existing sample routes.

The supplied Services response is a direct `data` array. Profiles are scoped to the
selected `userId` and render the original two-column service/evidence arrangement.
Business details, service category selection, rates/currency, coverage and job metrics
use supplied fields, including zero values. Business images use the shared safe-upload
gallery; pasted Markdown image links are normalized before the gallery's URL checks.
`isVerified` alone controls the verification badge; `expertType` does not override it.
Empty certification, membership and insurance arrays show empty states. Nonempty
credential record field mapping still needs a supplied example.

Populated certification, membership and insurance arrays now map the supplied item
contracts in the original service sidebar. Certificate images use the shared safe
upload gallery. Verification and expiry flags are displayed as supplied without
inferring verified status from dates. Service and customer biography, business
description and insurance description use the shared HTML-to-text formatter, which
preserves paragraphs, decodes entities and removes script/style contents; backend
HTML is never executed.

### Customer Jobs request

Live customer Jobs uses `GET /admin/customers/{customerId}/jobs` with page, limit,
search and status. The original customer profile shell and customer-jobs columns
are retained. Search is debounced with Enter/search-icon support, filters are URL
state and reset pagination, and requests are cancellable. The tab has its own query,
table loading state and retry feedback. Successful JSON passes through unchanged;
row and pagination mapping await the response example, with no synthetic job rows.

Customer Jobs maps the supplied `data.jobs` and direct `page`, `total`, `totalPages`
metadata. Job titles and dropdown View Job actions navigate to the existing job info
route using `_id`. Role, status, creation date and supplied budget objects/currency
are displayed. Duration uses `jobDuration` or `duration` when present; recurring
payment periods and milestone estimates are not substituted for job duration.

### Detail-page Back navigation

Shared Back navigation follows browser history, preserving the previous route's
filters and pagination (including customer Jobs → job info → customer Jobs).
Direct-entry fallbacks are labelled with their actual destination rather than Back.
This applies to job, customer, material, support and standalone transaction detail
navigation. History Back is a button with no misleading fallback URL on hover. The named
fallback is a normal link with standard new-tab behavior.

### Page loading errors

Dashboard data-load failures use the shared centered PageError view and Reload page
button. The shared content boundary hides and disables all route content, including
profile headers, tabs, filters and summary cards, while retaining the navbar/sidebar.
Errors from nested tabs and summary queries use the same boundary. Reload refreshes
the page; successful navigation/recovery clears the reported error. Dashboard render
errors also use this presentation. Form validation, mutation and download errors
remain local rather than replacing the page. Raw backend errors are never displayed.

### Customer marketplace listings request

The customer's Listed Items tab requests `GET /admin/customers/{customerId}/listings`
with page, limit, search and status, using the shared customer server transport.
It retains the original customer profile shell and listing table columns. Search is
debounced, filters use URL state and reset pagination, and loading matches the table.
Page request errors use the centered reload state while preserving navigation.
Successful JSON passes through unchanged; row and pagination mapping await the
response example. No synthetic materials are substituted for live records.

Customer listings now map the supplied `data.listings` plus direct `page`, `total`
and `totalPages`. Product names and View Listing open product info using `_id`.
Category, images, unit price/currency/metric, stock and zero sales values use supplied
fields. `displayStatus` takes precedence over raw status; Pending is yellow and Listed
green. Missing fields remain unavailable without response-schema rejection.

### Material listing moderation

Customer Listed Items, the all-materials catalog and product info share one moderation
control. Pending products offer List and Delist; listed/active products offer Delist;
delisted/unlisted products offer List. List requires confirmation and posts `{}` to
`POST /admin/materials/products/{productId}/list`. Delist opens an optional reason form
and posts `{ reason }` only when supplied to the confirmed `/delist` endpoint.
Requests use the authenticated same-origin transport, bounded optional reason and
origin/identifier checks, with no response-schema rejection or automatic retries.
Pending submissions prevent duplicate clicks and dismissal. Ambiguous results block
further actions until reload. Success invalidates product, material summary and customer
queries, including customer listings. Route-level slots compose customer tables with
material actions without cross-feature implementation imports. Tests mock mutations.

### Customer Orders request

Customer Orders requests `GET /admin/customers/{customerId}/orders` with only page,
limit and status through the shared authenticated customer transport. The original
customer profile and orders columns are retained, with matching loading and centered
reload errors. The status/page-size filters use URL state and reset the page on changes.
No search request/control is added because search is not supplied for this endpoint.
Successful JSON passes through unchanged. Customer orders map the supplied nested products
and direct pagination, preserving per-product currencies, unit prices and quantities.
Payment, order and delivery statuses are displayed separately. Each purchased product
links to order information with its product ID selected; actions provide View Order.
Pagination counts orders even when an order contains multiple product rows. Live
customer orders never substitute sample records.

### Customer Sales

The customer Sales tab requests `GET /admin/customers/{customerId}/sales` with
page, limit, debounced search and status. It reuses customer order transport,
response mapping and table controls, reading `data.sales` with direct pagination.
The confirmed Sales response contains one product object per sale; the shared
adapter supports this as well as Orders product arrays. Sale rows show purchased
products, per-product prices/currencies and quantities,
buyer links, delivery addresses and delivery statuses. When only a buyer ID is
supplied, the link shows that ID instead of inventing a buyer name. View Order
preserves the selected product. Loading skeletons, centered reload errors and
background updates follow the Orders tab.

### Customer Transactions request

Customer Transactions requests `GET /admin/customers/{customerId}/transactions`
through the authenticated customer transport, forwarding page, limit, search, status
and type only. Search is debounced with Enter/icon submission. Filters use URL state
and reset the page; status and the confirmed CREDIT/DEBIT transaction types use
dropdowns. Unknown successful
JSON passes through without response-schema rejection. The confirmed response maps
`data.transactions`, direct pagination, `_id`, `reference`, `createdAt` and per-row
currency. Direction takes precedence over debit/credit for the customer flow.
Missing counterparty names remain unavailable; sender/receiver IDs are not inferred
from the direction. Route composition reuses payment details and PDF actions with
the internal `_id`. No sample transactions replace live records.
The table has matching skeletons, background update feedback and centered reload
errors. Shared filter panels use compact Apply actions and consistent fields. Shared
primary buttons and modal confirmations use green with darker green hover transitions.

### Customer Subscriptions request

The customer Subscriptions tab requests
`GET /admin/customers/{customerId}/subscriptions` through the shared authenticated
customer transport. Only page and limit are forwarded; unsupported search and status
queries are omitted. URL-based page-size changes reset pagination. The screen uses
plan-card and history-table skeletons, centered reload errors and background update
feedback. Successful JSON passes through without response-schema rejection. Current
and historical subscriptions map `data.subscriptions` and direct pagination. The
plan carousel reads `data.plans`; only an active subscription matching the plan ID
marks a current plan. Catalogue `isActive` describes availability. Prices preserve
zero and have no inferred currency; positive durations replace synthetic monthly
labels. History shows the snapshot plan price and start date. The supplied receipts
array is empty, so receipt printing and Date Paid remain unavailable. Live customers
never receive sample plans or billing records. No billing or receipt
operation is enabled without its confirmed contract.

### Job listing moderation

Live Jobs, customer Jobs and Job Details share listing controls backed by
`POST /admin/jobs/{jobId}/actions`. Approval confirms and sends only
`{"action":"approve_listing"}`. Removing a listing requires a trimmed, nonempty
reason (up to 1,000 characters) with `action=remove_listing`. Server handlers enforce
same-origin JSON, a session cookie and safe IDs; the backend enforces allowed states.
Supplied detail `availableActions` takes precedence over status-based presentation.
No available-actions discovery endpoint is assumed. Successful mutations refresh
jobs, job summary and customer caches. Sensitive mutations never retry automatically;
uncertain outcomes block resubmission until reload. Cancel/pause/resume remain
unconnected. Fixture jobs remain previews.

### Customer account suspension and reactivation

Live customer info connects `POST /admin/customers/{customerId}/suspensions` and
`POST /admin/customers/{customerId}/reactivate`. Suspension sends lowercase type,
a selected reason and supporting context. Reason options include policy violations,
suspicious activity, fraud, abuse, spam, customer requests, account review and Other;
backend acceptance remains authoritative. Temporary
expiry is optional; a selected date is sent as `expiresAt` at midnight UTC, and an
empty date is omitted. The shared DatePicker handles expiry. Reactivation requires
a reason. Fixture controls remain previews. Customer and summary caches refresh on
success, submissions never automatically retry, and uncertain results require reload
before another submission. Server handlers enforce same-origin JSON, the session
cookie, payload validation and safe IDs; backend authorization remains authoritative.

### Customer password reset

Live customer info opens a confirmation before
`POST /admin/customers/{customerId}/password-reset`. The server forwards no request
body, using the selected customer ID and session cookie. The dialog explains the
one-time link's 30-minute expiry. Cancel sends nothing; pending state prevents
repeated submissions and dismissal. Success reports an email request and disables
another send for that mounted control. Sensitive requests never retry automatically;
uncertain outcomes require reload. Fixture customers retain disabled controls.

### Customer messages

Live customer info's Send Message dialog posts subject and message to
`POST /admin/customers/{customerId}/messages`. Both fields must contain text;
local limits are 200 subject and 1,000 message characters to fit the existing bounded
JSON transport. No alternate recipient is accepted from the form. The backend sends
an in-app notification and email. Cancel preserves the unsent draft; success clears
it and reports completion only after a successful response. Pending submissions
prevent duplicates; uncertain results block replay. Successful response payloads
are not schema-rejected. Fixture customers retain disabled messaging controls.

### Reports request

Authenticated Reports requests `GET /admin/reports` through the shared backend base,
with no date queries by default. Explicit URL-controlled date selections send
startDate and endDate.
Only those documented parameters are forwarded; request dates are validated and
successful JSON is passed through without schema rejection. The existing toolbar,
six-card layout, titles and chart shells are retained, with a matching skeleton,
background feedback and centered reload errors. Chart series map daily counts, job status counts and the supplied average success
rate, category items sold, and subscriber counts grouped by returned month and plan.
Backend definitions describe count semantics; charts preserve zero values, scale to
the data and do not add sample cohort overlays or decorative sales percentages.
Empty series show an empty state. Live reports do not substitute fixture metrics. The public preview
continues to show the existing synthetic Reports design. Export remains a draft.

### Report exports

Authenticated Reports connects the existing export form to `POST /admin/reports/export`.
Report choices map to `platform_churn`, `user_acquisition`, `job_success`,
`daily_active_users`, `material_sales` and `subscription_performance`.
The form sends report, startDate, endDate and lowercase pdf/csv/md format. The server
requires same-origin JSON and a session, validates the ordered date interval, and
streams a private attachment with a generated filename. JSON/HTML responses are not
accepted as downloads. Pending exports prevent duplicate requests; failures remain
in the dialog with retry available. The preview export stays disabled. CSV and
Markdown files are downloaded, never rendered as HTML. No export auto-retries.

### Settings request

Authenticated Platform Configuration and User Permissions request `GET /admin/settings`
through the shared backend base and session cookie. Only trimmed, nonempty search is
forwarded; the default request has no query. Spotlight and admin-role search use the
shared debounce/Enter behavior and URL state. Unknown successful JSON passes through
without response-schema rejection. Platform fields map the supplied platform values; withdrawal limits show the explicit
withdrawal currency. Other fees and plan prices have no inferred currency. Plans
show catalogue availability, not a customer current plan. Spotlight supports expert
and merchant membership for the same user, real ratings/listings/sold counts and
links to customer profiles; no completion percentages are invented. Published
selection reflects only the supplied IDs. Admin records are shown individually with
their supplied role, department, job title and explicit permissions; roles are never
used to infer permissions. Live views retain section/table shells,
loading skeletons and centered reload errors without substituting fixture values.
Writes remain unavailable until their endpoints are supplied. Public preview settings
continue using independent synthetic fixtures.

### Subscription plan updates

Settings' Edit Prices dialog sends `PATCH /admin/settings/subscriptions` with
`plans: [{ name, price, isActive }]`. Plans come from the settings response; zero
prices and explicit availability are preserved. Comma-formatted amounts are parsed
to numeric payloads and negative/invalid amounts are rejected. Clicking Edit Prices as a non-super-admin shows a permission error without opening
the editor or sending a request. The handler independently revalidates the session via
`/admin/current-user` and requires the exact confirmed `superAdmin` role before
forwarding the PATCH. The backend must independently enforce authorization. Success
refreshes settings and customer caches; errors retain the dialog and uncertain
outcomes block replay. No automatic mutation retry or synthetic saved state.

### Spotlight publishing

Settings supports one expert and one merchant selection, followed by an explicit
confirmation before `PUT /admin/settings/spotlight`. The payload contains only
expertUserId and merchantUserId; the same customer can fill both roles. Draft
selections and names survive searches. Publish displays a permission error for
non-super-admins; the shared settings mutation handler independently revalidates
the session and exact superAdmin role. Cancel sends nothing. Success refreshes
settings and customer data; failures preserve the selection, and uncertain outcomes
block replay. Only server-returned IDs determine published state. No automatic retry.

### Administrator invitations

Live User Permissions and Profile share the invitation dialog for
`POST /admin/create-admin`. The payload is firstName, lastName, email, mobile,
department, jobTitle and the supplied admin role. Required fields are validated;
non-super-admin clicks show a permission error and the server independently
revalidates the current-user session and exact superAdmin role. Successful responses
refresh settings data and show invitation feedback; no delivery is simulated.
Uncertain outcomes block duplicate invitation attempts until reload. Preview forms
remain drafts. Additional role values require a confirmed backend contract.

### Signed-in admin profile request

Authenticated Profile requests `GET /admin/profile` through the shared session
transport, forwarding page, limit and optional hours only. Hours is omitted by
default so the backend supplies its last-24-hours behavior. Activity controls use
URL state and reset pagination when changed. The skeleton matches the action row,
profile header, portrait/details grid and activity rows. Successful JSON passes
through without response-schema rejection; identity maps `data.admin`, activity maps `data.activity`, and pagination reads
page, limit, total and totalPages. Last-login time and activity timestamps display
in UTC; lastLoginIp is labelled as an IP, not a geographic location. Activity does
not imply a success status absent from the response. Customer-target events link to
their customer profile. Null or unavailable portraits use the existing placeholder. Live views do not show the synthetic persona or activity events.
The public preview continues to use its existing profile fixtures. Errors use the
shared centered reload page; background requests keep the loaded structure visible.

### Admin password changes

Authenticated Change Password posts the confirmed currentPassword, newPassword and
confirmPassword fields using `PATCH /admin/change-password`. The same-origin handler
reads the HttpOnly session cookie, validates the existing password form requirements,
and returns no upstream credentials. Passwords are not stored in mutation variables,
URLs or persistent UI state; form fields clear after a request. Pending submissions
prevent duplicates. Success shows confirmation; uncertain results block another
attempt until reload. Errors remain inline and raw backend messages are not exposed.
No session revocation behavior is assumed. Public preview submission stays disabled.

### Platform settings updates

Super admins can edit the supplied platform fields inline and save through
`PATCH /admin/settings/platform`. Only changed fields are sent; missing support
email remains empty until explicitly entered. Amount inputs accept comma grouping
and serialize as numbers. Percentages, email, supported withdrawal currency and
withdrawal-limit ordering are validated. Cancel discards the draft. Non-super-admin
clicks display a permission error; the shared server handler revalidates the current
session and role before forwarding. Success refreshes settings; uncertain results
block replay. No synthetic save or automatic retry is used.

Product-specific material orders use the authenticated
`GET /admin/materials/products/{productId}/orders` endpoint, with optional
`search`, `deliveryStatus`, and `paymentStatus` filters. The page reuses the
Orders table, debounced search, filters, and loading UI while retaining Product
Info navigation. No pagination parameters are sent until that contract is
confirmed. Responses pass through without schema rejection. The confirmed product-orders
response populates buyer and merchant links, product images and links, quantity,
sale price, and payment/delivery badges. The table skeleton matches the loaded
layout. Product orders display summary cards from their own response, with matching
loading skeletons; the layout omits the generic sample material summary. Both order
tables format sale prices with the currency supplied on each order and comma
grouping. Missing currency falls back to a grouped amount without assuming NGN.

Admin password recovery uses the configured API base URL and
`/admin/password-reset/request`, `GET /admin/password-reset/:token`,
`/admin/password-reset/verify-authenticator`, and `/admin/password-reset/complete`.
The request screen always shows generic delivery status. Reset links may open
`/reset-password?token=...` or `/reset-password/:token`; validation removes the
link token from the browser URL. Reset and authorization credentials use scoped,
HttpOnly, SameSite Strict cookies (30 minutes and 10 minutes respectively).
The authorization token is never returned to JavaScript. An opaque flow ID prevents
one tab from submitting against a recovery started in another tab. Passwords and
codes stay out of query keys and mutation variables. No recovery mutation retries
automatically, and uncertain results require a reload. The UI enforces 12 characters,
mixed case, a number, a symbol, and matching confirmation; the backend enforces
expiry, eligibility, authenticator validity, single use, and last-five-password
history. Successful recovery returns to sign-in without creating a session.

The authenticated Overview page requests `GET /admin/overview` through the
existing server API base URL, session cookie, and centralized client. The date
selector stores `range` in the URL (7d, 30d, or 90d). All removes range and date
queries; the request omits range. Overview customer search opens the Customers
page with its search URL parameter after typing stops, Enter, or the search icon. Range changes retain the current
cards while fetching. The supplied response populates headline totals and changes,
transaction/job/customer breakdowns, revenue totals and dated trend points, quick
action counts, and trade totals. Missing values remain unavailable; zero stays zero.
Amounts use comma grouping without assuming a currency. The handler passes JSON
through without response-schema rejection. Initial loading mirrors the overview
layout; errors use the shared centered reload state within the dashboard shell.
Public fixture rendering remains separate from the authenticated overview.
