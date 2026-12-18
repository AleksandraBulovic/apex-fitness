# Project Specification: APEX Fitness Website

Official website for **APEX Fitness**, a gym in Novi Beograd.

Status: **Phase 1 (setup and documentation)**. No pages are built yet. The booking system (§10–§12) is **proposed and awaiting approval**. Last updated: 2026-12-17.

> **How to read this document.** Every fact about the business is tagged:
> - **CONFIRMED**: published by APEX itself (Instagram bio, logo file, or the owner).
> - **INDICATED**: suggested by APEX's Instagram (for example a highlight title), but the details are unknown.
> - **TODO / TO BE CONFIRMED**: unknown. Do not publish anything here until the owner confirms it.
>
> Nothing in this document may be "filled in" with likely-sounding content. If something is unknown, the site shows a clearly marked placeholder in development and the section is left out in production.

## 1. Business facts

### Sources used

| Source | What it gave us | Date checked |
| --- | --- | --- |
| Instagram [@apex.fitness.nbg](https://www.instagram.com/apex.fitness.nbg/), logged-out view | Bio text (truncated after "more"), highlight titles, links | 2026-12-17 |
| Logo file and gym photos sent by the client | Logo colors and shape, photo style | Sent 2026-12-07, sent again 2026-12-17 (see §7) |

Instagram's photos, videos and full bio were **not readable** with the tools available. The visual analysis therefore relies only on the logo and photos the client sent.

### What we know

| Item | Value | Status |
| --- | --- | --- |
| Name | APEX Fitness (Instagram display name: "•Apex•"; logo reads "APEX FITNESS") | CONFIRMED |
| Location | Novi Beograd | CONFIRMED by client |
| Main promise (bio, verbatim) | "Pomažemo ti da skineš stomak i dobiješ mišiće za samo 45 minuta treninga, bez ludih dijeta." | CONFIRMED |
| Training session length | 45 minutes (from the bio) | CONFIRMED as a marketing claim; whether it applies to every program is TO BE CONFIRMED |
| Coach | Instagram handle @teodoraa.kucc is listed as "Coach" in the bio | CONFIRMED handle; full name, role and consent to appear on the site are TO BE CONFIRMED |
| Yoga | Bio line "Yoga" | INDICATED |
| Functional training | Highlight "•Functional•" | INDICATED |
| Physiotherapy | Highlight "APEX physio" | INDICATED |
| Pet friendly | Highlight "•Pet Friendly•" | INDICATED |
| Other people seen on the profile | Other coach and yoga accounts appear in the post grid | TO BE CONFIRMED: who works at APEX and who only collaborates |
| Membership prices | **Not shown anywhere on the public website.** Visitors are invited to contact the gym or send a booking request instead | CONFIRMED by owner (2026-12-17) |
| Online booking | Wanted: visitors see free time slots and send a booking request; the owner manages availability and requests | CONFIRMED by owner (2026-12-17); design in §10–§12 awaits approval |
| Instagram link | https://www.instagram.com/apex.fitness.nbg/ | CONFIRMED |
| Threads | @apex.fitness.nbg | CONFIRMED |
| Google profile link (from the bio) | `g.co/kgs/bEZdHK7` | CONFIRMED link; we have not read its contents. The address and hours there must still be confirmed by the owner |

### Unknown: TODO / TO BE CONFIRMED

- [ ] Exact address and map location
- [ ] Phone number, e-mail, WhatsApp/Viber
- [ ] Opening hours
- [ ] Full list of services and short descriptions (functional, yoga, physio, personal training, others?)
- [ ] Group sizes, class schedule
- [x] ~~Whether prices may be published~~: decided, they are **not** published (see above)
- [ ] Booking decisions: see §12
- [ ] Free or paid trial session: does it exist?
- [ ] Team: names, roles, qualifications, photos, consent to be shown
- [ ] Pet-friendly rules
- [ ] Brand story for the "O nama" (About us) page
- [ ] Client results (before/after): written consent from each person shown
- [ ] Legal entity name and tax ID (PIB) for the footer, if required
- [ ] Domain name and hosting

## 2. Purpose and audience

**Purpose:** present APEX to people who find it on Instagram or Google Maps, and make it easy to get in touch and come to a first training.

**Main calls to action:**
1. **Send a booking request** ("Zakaži termin"), through the booking system in §10.
2. **Contact APEX** for anything else, including membership questions. Because prices are not published, every mention of membership leads here, with wording like "Za informacije o članarinama, javi nam se". Contact channels (phone, Instagram DM, form) are TO BE CONFIRMED.

**No prices rule:** no price, price range, "from X RSD", discount amount or pricing table may appear on any public page, in metadata or in structured data (schema.org `Offer`/`priceRange`).

**Audience:**
- People in and around Novi Beograd who want to lose fat and build muscle without extreme diets. This matches the bio's promise.
- Existing members who check hours, location or contact details.
- Most visitors arrive on a **phone**, from Instagram.

## 3. Language

- **Serbian (Latin script) is the primary and, for now, only language.** HTML `lang` is `sr-Latn`.
- Tone: direct and informal, addressing the reader as **"ti"**, as the Instagram bio does.
- English may be added later. If so, Serbian stays at the root (`/`) and English goes under `/en`. This is not planned yet.

## 4. Technology

The technical architecture from Phase 1 stays as it is. The rebrand only changes content and design tokens.

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI library | React 19 |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS 4, tokens in `src/app/globals.css` |
| Fonts | `next/font/google` (self-hosted at build time) |
| Linting | ESLint with `eslint-config-next` |

No other runtime dependencies are added without a documented reason.

## 5. Planned pages (not built yet)

Route names are in Serbian. Pages marked TBC are built only once the owner provides their content.

| Route | Page | Main content | Content status |
| --- | --- | --- | --- |
| `/` | Početna (Home) | Promise from the bio, services overview, photos, call to action | Partly available (bio). Photos TODO |
| `/o-nama` | O nama (About) | Story, approach, space | TODO |
| `/treninzi` | Treninzi (Training) | One block per confirmed service | TODO: services to confirm |
| `/tim` | Tim (Team) | Coaches who agreed to be shown | TODO |
| `/galerija` | Galerija (Gallery) | Real APEX photos only | TODO: photos |
| `/kontakt` | Kontakt (Contact) | Address, hours, map, contact options; membership enquiries | TODO |
| `/zakazivanje` | Zakazivanje (Booking) | Choose session type, date, free slot; send request (§10) | Awaits approval of §10–§12 |
| `/politika-privatnosti` | Politika privatnosti (Privacy policy) | How booking contact data is used and stored. Required because the booking form collects personal data | TODO: text must be provided or approved by the owner |
| `/admin` | Admin panel (not public) | Availability settings and booking management (§10.3). Login required, hidden from search engines | Awaits approval |

**Removed:** the `/clanarine` (Membership/Pricing) page. The owner does not want prices online.

## 6. Out of scope for now

Not started until each one is planned separately:

- Chatbot or AI assistant.
- Online payments and deposits.
- Customer accounts (visitors book without registering).
- CMS for editing page content.
- Automatic SMS/WhatsApp reminders.

**Moved into scope:** online booking (§10), and with it a database and an admin login. They are still **not implemented**: the design in §11 needs approval first.

The architecture leaves room for the rest: data access goes in `src/lib`, API route handlers in `src/app/api`.

## 7. Content and photo rules

- **Only real APEX photos and videos** are published as APEX. No stock photos of other gyms, no AI-generated images presented as the gym.
- **Exception (owner decision, 2026-12-18):** a licensed stock photo may be used as a **decorative background** if it shows no recognisable gym interior, branding or identifiable person, so it cannot be mistaken for the APEX space. These photos live in `public/images/stock/` and `stockImages` in `src/config/images.ts`, with source and license noted. First use: the "O nama" banner (hands and chalk-like dust, Unsplash, Austin Ban).
- Until real photos arrive, development uses **neutral placeholders** (plain dark blocks labelled "TODO: fotografija"). These are never deployed to production.
- People in photos, especially before/after results, need the owner to confirm they agreed to appear on the website.
- The logo needs a **high-resolution or vector file** (SVG, PDF or AI). The only logo file is a small WhatsApp JPEG (602×479 px). The transparent PNG made from it is just 287×86 px.

### Current image inventory (2026-12-17)

| Where | What | Status |
| --- | --- | --- |
| `public/images/brand/` | Logo (transparent PNG) and the logo-on-plate post | Usable; logo is low resolution |
| `public/images/gym/` | 12 real training and space photos | Usable once the person shown is confirmed to agree. Listed in `src/config/images.ts` |
| `assets/pending-consent/` | 3 before/after photos | **Not public.** Outside `public/` and ignored by git. Usable only after written consent |
| `images/` (project root) | The folder as delivered: originals, copies from the old static site and **4 stock photos** (`program-yoga.jpg`, `trener-1/2/3.jpg`) | To be deleted after confirmation. The stock photos must never be used |

Still missing: yoga, physio, team portraits, reception and entrance, wider shots of the whole space.

## 8. Non-functional requirements

- **Responsive:** mobile-first, tested from 360 px wide up to large desktops.
- **Performance:** Lighthouse performance score of 90 or higher on mobile. Images through `next/image`, fonts through `next/font`.
- **Accessibility:** WCAG 2.2 AA. Contrast rules are in `DESIGN_SYSTEM.md`. Full keyboard support. Animations respect `prefers-reduced-motion`.
- **SEO:** Serbian metadata on every page, Open Graph images, `sitemap` and `robots` through Next.js metadata files. Local SEO (address, hours as structured data) is added once those facts are confirmed.
- **Maintainability:** design values come only from tokens; business facts live in one place (`src/config`), never hard-coded in components.

## 9. Project structure

```
src/
  app/                 Routes, layouts, global styles (App Router)
  components/
    ui/                Small reusable building blocks (Button, Container, Heading)
    layout/            Site chrome (Header, Footer, Navigation)
    sections/          Page sections composed from ui components (Hero, CTA)
  config/              Site settings and business facts (site.ts)
  lib/                 Helpers and, later, data access
  types/               Shared TypeScript types
public/
  images/              Real APEX photos and logo
```

Rules:

- `app/` holds routing files only, plus page-specific pieces in private `_components` folders when needed.
- A component used in two or more places moves to `components/`.
- Import with the `@/` alias (for example `@/components/ui/button`).
- Every business fact (address, hours, services, team) lives in `src/config`. A missing fact is `null` with a `// TODO: potvrditi sa vlasnikom` comment, so the page can hide that section automatically.
- Exception: availability, session types and bookings live in the **database** (§11), because the owner changes them without a developer.

---

## 10. Booking system: requirements

Status: **requirements confirmed by the owner; solution proposed in §11; not implemented.**

### 10.1 What a booking represents

A visitor never books "the gym" in general. Every booking is for one **session type** (vrsta termina). The owner creates and edits session types in the admin panel. Each one has its own:

- name and short description (for example "Personalni trening", "Grupni trening", "Probni trening");
- duration (for example 45, 60 or 90 minutes);
- capacity per slot (1 for an individual session, more for a group);
- weekly times when it can be booked;
- whether requests need the owner's approval.

**We do not assume which session types exist.** The owner defines them (§12, decision B1). The system works the same for one type or many.

### 10.2 Public booking flow (`/zakazivanje`)

1. Choose a session type (skipped if only one is active).
2. Choose a date. Dates that are closed or outside the booking window are disabled.
3. See that day's slots, each marked as one of:
   - **Slobodno** (available). Group sessions can also show "još X mesta" (X places left) if the owner wants (B6).
   - **Popunjeno** (full): capacity reached.
   - **Nedostupno** (unavailable): blocked by the owner, already started, or too soon to book.
4. Choose an available slot.
5. Enter first and last name, phone, e-mail, an optional note, and tick the privacy consent box (required).
6. Submit. The server checks everything again (§11.5) and either:
   - saves the request and shows a confirmation screen: "Zahtev je poslat. Javićemo ti se da potvrdimo termin." (Request sent; we will contact you to confirm), with the request summary; or
   - says the slot was just taken and shows the updated slots, keeping what the visitor typed.

The confirmation screen confirms that the **request was received**, not that the training is confirmed, unless the session type is set to auto-confirm (§10.5).

A slot is **never shown as available** if it is full, blocked, on a closed day, outside working hours, in the past, or inside the minimum notice time.

### 10.3 Admin panel (`/admin`)

Only the owner (and any staff the owner adds, see B9) can log in. Everything below works without a developer.

| # | Owner can… | Where |
| --- | --- | --- |
| 1 | Set opening and closing hours for each day of the week, including split shifts (for example 07–12 and 16–22) | Radno vreme (Working hours) |
| 2 | Mark weekdays as closed | Radno vreme |
| 3 | Set duration, capacity and approval rule for each session type | Vrste termina (Session types) |
| 4 | Block specific slots or time ranges, for all session types or one | Blokade (Blocks) |
| 5 | Mark holidays and exceptional days: fully closed, or open with different hours | Izuzeci (Exceptions) |
| 6 | See all booking requests as a list (filter by status, date, type) and in a week calendar | Rezervacije (Bookings) |
| 7 | Confirm or reject pending requests | Rezervacije |
| 8 | Cancel a booking, which frees the place at once | Rezervacije |
| 9 | See the customer's name, phone and e-mail, with tap-to-call and tap-to-email links | Booking detail |
| 10 | Change any setting at any time. Changes affect future slots only, existing bookings keep their time (§11.4) | All settings pages |

The admin panel must work well on a **phone**: the owner will probably manage requests from the gym floor.

### 10.4 Capacity

- Each **session type** has a default capacity (1 = individual, more than 1 = group).
- The owner can **override capacity for one specific slot** (for example a group class with fewer places on a holiday week).
- One global capacity for the whole gym is **not** enough: an individual session and a group class can't share one number.
- Overbooking is prevented in the database itself, so two people can't both get the last place, even if they press "send" at the same moment (§11.3).
- Open question (B2): can different session types run at the same time, or do they share one trainer or room? If they share, booking one should block the others. The proposed design supports both: see §11.2, `resource`.

### 10.5 Approval

Each session type has a setting "requires approval":

- **On (proposed default):** a new request is `PENDING` until the owner confirms or rejects it.
- **Off:** the request becomes `CONFIRMED` immediately. This suits, for example, group classes with free places.

While a request is `PENDING`, its place is **held** so no one else can take it. To stop unanswered requests from blocking slots forever, a pending request can expire after a set number of hours (setting, B4). An expired request no longer holds its place and is shown to the owner as expired.

### 10.6 Statuses and their effect on availability

| Status | Meaning | Takes a place? | Can change to |
| --- | --- | --- | --- |
| `PENDING` | Request received, waiting for the owner | **Yes**, until it expires (§10.5) | `CONFIRMED`, `REJECTED`, `CANCELLED` |
| `CONFIRMED` | Owner accepted, or auto-confirmed | **Yes** | `CANCELLED`, `COMPLETED` |
| `REJECTED` | Owner declined the request | No, place freed | Final |
| `CANCELLED` | Cancelled by the owner (or by the customer, if B7 is approved) | No, place freed at once | Final |
| `COMPLETED` | The session took place | Yes, but the slot is in the past so this never affects booking | Final |

Rules:

- Only `PENDING` (not expired) and `CONFIRMED` count against capacity.
- `COMPLETED` is set by the owner, or offered as a one-click "mark past confirmed sessions as completed". No background jobs are needed (§11.6).
- Every status change is recorded with time and who made it, so there is a history if a customer disputes something.
- Final statuses can't be reopened. A rejected or cancelled customer makes a new request instead. This keeps the capacity rules simple and safe.

### 10.7 Working hours and exceptions: how the owner manages them

Three layers. Each later layer overrides the earlier ones for the time it covers:

1. **Weekly template** (repeats every week): opening hours per weekday, plus the times each session type is offered within them. For example "Personalni trening: Mon–Fri 07:00–21:00" or "Grupni trening: Tue and Thu 18:00".
2. **Date exceptions** (one date or a date range): closed (holiday, vacation) or open with special hours.
3. **Blocks** (exact times): for example "Wed 17 Dec, 10:00–12:00, all session types" or "only Grupni trening".

Slots are **calculated** from these rules when someone looks at a date. They are not stored in advance. So changing the template applies to all future weeks automatically, and nothing has to be "generated" by hand.

### 10.8 Data, privacy and notifications

- The form collects personal data (name, phone, e-mail). Under Serbia's personal data law (Zakon o zaštiti podataka o ličnosti), the site needs a **privacy policy** and a required consent checkbox. The consent time is stored with the booking.
- Customer data is **never** sent to the public page. The public slot view only receives counts and statuses.
- How long booking data is kept is an owner decision (B10). Proposed: delete or anonymise 12 months after the session.
- Notifications are an open decision (B5): on-screen confirmation only, or also e-mail to the customer and to the owner. E-mail needs an e-mail sending service.

---

## 11. Booking system: proposed technical solution (awaiting approval)

### 11.1 Stack additions

| Need | Proposal | Why |
| --- | --- | --- |
| Database | **Supabase** (hosted PostgreSQL) | Already named as the likely choice. PostgreSQL can lock rows and run transactions, which is what prevents overbooking. Free tier is enough to start |
| Admin login | **Supabase Auth** (e-mail + password, or magic link) | Same service, no separate auth system |
| Server logic | Next.js Server Actions and route handlers in `src/app` | Fits the existing architecture; customer data never touches the browser except in the admin panel |
| Validation | **Zod** (one small library) | The same rules check the form in the browser and again on the server. Writing this by hand is error-prone |
| Dates and time zone | Built-in `Intl` APIs first; add a date library only if needed | Avoids a dependency |

New dependencies, **each needing your approval before installation**: `@supabase/supabase-js`, `@supabase/ssr`, `zod`. Calendar views in the admin panel are built with plain components, without a calendar library.

### 11.2 Database tables

All times are stored as `timestamptz` (UTC) and calculated in the **Europe/Belgrade** time zone, so summer/winter time changes are handled correctly.

| Table | Purpose | Main columns |
| --- | --- | --- |
| `session_types` | What can be booked | `id`, `name`, `description`, `duration_minutes`, `default_capacity`, `requires_approval`, `resource` (optional, B2), `is_active`, `sort_order` |
| `opening_hours` | Weekly gym hours (several rows per day allowed, for split shifts) | `weekday` (1–7), `opens_at`, `closes_at` |
| `session_schedules` | When each type is offered in a normal week | `session_type_id`, `weekday`, `start_time`, `end_time`, `slot_step_minutes` |
| `date_exceptions` | Holidays and special days | `date_from`, `date_to`, `kind` (`CLOSED` / `SPECIAL_HOURS`), `opens_at`, `closes_at`, `reason` |
| `slot_blocks` | Blocked times | `starts_at`, `ends_at`, `session_type_id` (empty = all types), `reason` |
| `capacity_overrides` | Different capacity for one slot | `session_type_id`, `starts_at`, `capacity` |
| `bookings` | Requests and bookings | `id`, `session_type_id`, `starts_at`, `ends_at`, `status`, `customer_name`, `customer_phone`, `customer_email`, `customer_note`, `consent_at`, `pending_expires_at`, `admin_note`, `created_at`, `updated_at` |
| `booking_status_history` | Audit trail | `booking_id`, `from_status`, `to_status`, `changed_by`, `changed_at`, `reason` |
| `booking_settings` | One row of global settings | `booking_window_days`, `min_notice_hours`, `pending_expiry_hours`, `show_remaining_places` |

`bookings.starts_at` and `ends_at` are copied at booking time. If the owner later changes a session's duration, existing bookings keep their original times.

**Access rules (Row Level Security):** the public can't read any table that holds personal data. Availability is served by one database function that returns only slot times, statuses and remaining places. Only logged-in admins can read and change bookings and settings.

### 11.3 How overbooking is prevented

Every booking is created through **one database function** (`create_booking`) that, in a single transaction:

1. Locks the requested slot (a PostgreSQL transaction lock keyed on session type + start time, or on resource + time if B2 says types share a resource).
2. Checks again that the slot exists in the schedule and is not closed, blocked, past or too soon.
3. Counts bookings that hold a place: `CONFIRMED`, plus `PENDING` that has not expired.
4. Compares the count with the capacity (override, or the type's default).
5. Inserts the booking only if a place is left. Otherwise it returns "slot full".

When two visitors book the last place at the same moment, the second one waits for the first to finish. Then it sees the slot full and gets a clear message. Admin confirmations go through the same kind of locked check.

### 11.4 Changing settings when bookings exist

- New settings apply to slots that have **no bookings yet**.
- If the owner blocks a time, closes a day or shortens hours where bookings already exist, the admin panel **warns** and lists them. The owner decides whether to cancel them. Nothing is cancelled automatically.

### 11.5 Validation

Checked in the browser for quick feedback, and always again on the server:

| Field / rule | Check |
| --- | --- |
| Name | Required, 2–100 characters, letters including č ć š ž đ |
| Phone | Required, a valid Serbian or international number, stored in one format (+381…) |
| E-mail | Required (or optional, B8), valid format, stored in lowercase |
| Note | Optional, up to 500 characters |
| Consent | Must be ticked |
| Session type | Exists and is active |
| Date and time | Inside the booking window, at least the minimum notice ahead, matches a real slot in the schedule |
| Capacity | Checked inside the locked transaction (§11.3), never trusted from the browser |
| Spam | Hidden "honeypot" field and a limit per phone/e-mail/IP (for example 3 requests per hour). A CAPTCHA only if spam actually appears |

### 11.6 No background jobs needed

- Expired `PENDING` requests are ignored automatically by the availability check, which compares `pending_expires_at` with the current time.
- Past sessions are marked `COMPLETED` from the admin panel.

This avoids scheduled jobs (cron), which keeps hosting simple.

### 11.7 Delivery plan (after approval)

Each step ends with lint, build and a demo before the next one starts:

1. Database schema, access rules and the `create_booking` function, with tests for capacity and simultaneous bookings.
2. Admin login and settings: working hours, exceptions, session types, blocks.
3. Public slot view and booking form.
4. Admin booking list, calendar and status actions.
5. Notifications, if approved (B5).

### 11.7a Manual bookings by the owner (added 2026-12-18)

- **What:** in admin (Rezervacije → "Dodaj rezervaciju ručno"), the owner adds sessions agreed in person, by phone or on Instagram.
- **Column:** `bookings.source` is `website` or `admin`.
- **Effect on availability:** a manual booking takes its place exactly like a website booking, so the slot disappears from the public calendar. Capacity counts overlapping bookings of the same type, so an off-schedule time also blocks the slot it overlaps.
- **Conflicts:** the owner sees a warning for each one (full, closed day, outside opening hours, trainer busy, blocked time) and can still save on purpose. In the database this is an owner-only insert inside the same locked transaction as public bookings.
- **Contact details:** phone and e-mail are optional. With a phone number, the session is linked to the person, e.g. for APEX 45.
- **Past sessions** can be entered directly as COMPLETED.

### 11.8 APEX 45 challenge (added 2026-12-18; a proposal the owner still has to confirm)

- **Public page `/apex-45`:**
  - Content: rules, milestones (5, 10, 20, 30, 45 sessions), a sample card and a booking CTA.
  - Not in the main menu until the owner confirms the challenge.
  - All copy is marked PRIMER.
- **Progress:**
  - Progress counts bookings with status COMPLETED ("Održano") for the participant's phone, dated inside the 45-day window.
  - Only the owner can set COMPLETED, so customers cannot add sessions themselves.
  - Logic: `src/lib/challenge/challenge.ts`.
- **Participants:**
  - The owner enrolls participants in admin, in the "APEX 45" tab.
  - Demo: localStorage, which starts empty.
  - Database: table `challenge_participants` (id, customer_key, customer_name, start_date, created_at). Only the owner can insert or delete rows (RLS).
- **Achievement card:**
  - Drawn in the browser on a canvas, as a 1080×1920 PNG. It can be downloaded or shared with the native share sheet.
  - No personal data goes into URLs or file names. The card shows the first name only.
- **No leaderboard** and no public list of participants.
- **Not built yet:** a customer's own "Moj napredak" (my progress) page. It needs the real backend and customer login, e.g. an email magic link. Until then the trainer shares the card.

---

## 12. Decisions needed from the owner

### Answers so far (2026-12-17)

| # | Answer | Applied as |
| --- | --- | --- |
| B1 | Use examples for now, fix later | Example types: Personalni, Probni, Grupni funkcionalni, Joga (active), APEX Physio (inactive). All marked PRIMER |
| B2 | Use examples | Personalni + Probni share the resource "trener"; Grupni + Joga share "sala"; Physio independent |
| B3 | Approved | 45 min (from the bio) except Joga 60 min; capacity 1 / 8 / 10 |
| B4 | Approved as proposed | Manual approval for every type; pending requests expire after 24 h |
| B5 | E-mail, if free | Planned with a free e-mail service tier when the database is connected; not built yet |
| Tech | All approved: Supabase, `@supabase/supabase-js`, `@supabase/ssr`, `zod` | `zod` installed and used. Supabase packages are installed when the gym's Supabase account exists, so no unused dependencies sit in the project |

**Current state: a working demo.** Public booking (`/zakazivanje`) and the admin panel (`/admin`) run on the real slot rules in `src/lib/booking/`, but store data only in the visitor's browser (`demo-store.ts`). Before launch: connect Supabase (§11), add the admin login, and replace the example data.

The questions below remain open. Answers B1–B3 are examples that the owner still has to replace with real ones.

| # | Question | Options | Proposal |
| --- | --- | --- | --- |
| B1 | **What can be booked?** | Personal training / group classes (functional, yoga…) / trial session / physio / general gym access | Ask the owner for the list. Start with 1–3 types. General gym access is usually covered by membership and not booked per visit: TO BE CONFIRMED |
| B2 | Can different session types happen **at the same time**, or do they share one trainer or room? | Independent / shared resource | TO BE CONFIRMED. The design supports both |
| B3 | Duration and capacity of each type | e.g. 45 min (bio), 60, 90 | TO BE CONFIRMED per type |
| B4 | **Approval**: which types need manual approval, and how many hours before an unanswered request expires? | Manual for all / auto-confirm for some | Manual for all, expiry 24 h |
| B5 | **Notifications**: how does the customer learn that a request was confirmed or rejected? | Owner calls or messages / automatic e-mail / both | Owner calls at first; automatic e-mail later |
| B6 | Show "places left" on group slots? | Yes / no | Yes |
| B7 | Can customers **cancel** themselves (link in e-mail) and until when? | No / yes, up to X hours before | No at first; the owner cancels |
| B8 | Is e-mail **required**, or is phone enough? | Required / optional | Required, as specified; reconsider if it drives visitors away |
| B9 | Who uses the admin panel? | Owner only / owner + trainers | Owner only at first |
| B10 | How long to keep customer data? | e.g. 6, 12, 24 months | 12 months after the session |
| B11 | Booking window and minimum notice | e.g. up to 30 days ahead, at least 2 h before | 30 days / 2 h |
| B12 | Is booking for new visitors only, existing members, or both? | | TO BE CONFIRMED: this affects the form text |
| B13 | Privacy policy text and the legal entity responsible for the data | | Owner must provide or approve |

**Technical approvals needed from you:** Supabase as the database and login provider (account owned by the gym, not by the developer), and the three new libraries in §11.1.
