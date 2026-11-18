# Jobtrack

<!-- impeccable:product-schema 1 -->

## Platform

web

The HTML/CSS/JavaScript interface runs in a modern browser and in an Electron
wrapper packaged for Linux. The desktop wrapper does not use a separate native
design language.

## Users

A single job seeker managing their own applications on their device. The
confirmed focus is a personal job search, not recruiting teams or collaboration.

## Product Purpose

Keep applications and follow-ups from getting lost. Help the user record each
opportunity, see its current stage, and identify when to follow up.

Success means the user can keep an accurate application record and spot due
follow-ups without maintaining a separate spreadsheet.

## Operating Context

- Add company, role, application date, follow-up date, and optional notes.
- Review the status board, application counts, and application insights.
- Update an application's stage as the job search progresses.
- Review follow-ups due today or overdue.
- Export CSV for backups or transfer, and import CSV to replace existing records
  after confirmation.
- Preview by opening `index.html`; no server or frontend build is required.

## Capabilities and Constraints

- Plain HTML, CSS, and JavaScript; no frontend framework or backend.
- Records persist in `localStorage`; there is no login or cloud sync.
- Browser and Electron storage are separate. CSV is the existing transfer path.
- Stages are `applied`, `followed-up`, `interview`, `offer`, `rejected`, and
  `ghosted`.
- Follow-up dates default to seven days after the application date.
- A follow-up is due when its date is today or earlier and its stage is
  `applied` or `followed-up`.
- Dates are stored as `YYYY-MM-DD` strings and calculated using local dates.
- Core functionality is local; Google Fonts currently makes network requests
  when available, with system fallback fonts offline. Do not claim that the app
  makes no external requests.
- Linux AppImage packaging exists. The build script currently depends on the
  developer's external-drive path; Windows and macOS packaging are not configured.
- Current functionality, including CSV import/export, is the confirmed product
  scope. The export exclusion in `docs/prd.md` describes an older scope and is
  not authoritative for current capabilities.

## Brand Commitments

The existing user-facing name is Jobtrack. Init does not establish a new visual
identity or change existing copy.

## Evidence on Hand

- `index.html`, `style.css`, and `app.js`: implemented dashboard and workflows.
- `README.md`: current usage, packaging, data, backup, and privacy information.
- `docs/rules.md` and `docs/schema.md`: follow-up rules and record format.
- `electron-main.cjs` and `docs/appimage.md`: desktop wrapper and packaging.
- `docs/design.md`: existing layout notes, left unchanged by init.

Do not invent testimonials, adoption numbers, or performance claims.

## Product Principles

- Keep the personal application-and-follow-up workflow simple.
- Preserve local ownership and make backup and transfer explicit.
- Make due follow-ups and application stages easy to identify.
- Describe implemented capabilities and storage boundaries accurately.

## Open Decisions

- No product-specific accessibility standard or additional user needs have been
  confirmed.
- No differentiated market-positioning claim has been established.
