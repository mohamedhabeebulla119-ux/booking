# HotelBoss — Hotel Room Booking & Property Management System (PMS)
## Complete Architectural Specification & Engineering Master Plan

> **System Designation**: Single-Property Luxury Hotel Booking & Property Management System  
> **Target Deployment**: High-end Boutique Hotel & Resort (Sri Lanka / Global)  
> **Primary Technology Stack**: Next.js 14 (App Router) / React 18, TypeScript, Tailwind CSS, Prisma ORM, PostgreSQL (Supabase Compatible), PayHere Sri Lanka / Stripe, Cloudinary / S3, Nodemailer / Resend  
> **Document Purpose**: Definitive Single Source of Truth (SSOT) and engineering specification for developers, architects, and autonomous AI agents.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [System Architecture & Technology Stack](#2-system-architecture--technology-stack)
3. [Customer-Facing Website Specification](#3-customer-facing-website-specification)
4. [Admin & Staff Property Management Dashboard](#4-admin--staff-property-management-dashboard)
5. [Booking Lifecycle & Business Rules Engine](#5-booking-lifecycle--business-rules-engine)
6. [Database Architecture & Data Dictionary](#6-database-architecture--data-dictionary)
7. [UI/UX Design System & Brand Identity](#7-uiux-design-system--brand-identity)
8. [Security, Concurrency & Reliability Architecture](#8-security-concurrency--reliability-architecture)
9. [Payment Gateway & Webhook Reconciliation Engine](#9-payment-gateway--webhook-reconciliation-engine)
10. [Transactional Email & Notification Pipeline](#10-transactional-email--notification-pipeline)
11. [Visual System Workflows & Mermaid Diagrams](#11-visual-system-workflows--mermaid-diagrams)
12. [Phased Implementation Roadmap](#12-phased-implementation-roadmap)
13. [Testing Strategy & Quality Assurance](#13-testing-strategy--quality-assurance)
14. [Local Development, Environment Setup & Deployment](#14-local-development-environment-setup--deployment)
15. [Repository Gap Analysis & Implementation Status](#15-repository-gap-analysis--implementation-status)

---

## 1. Project Overview

**HotelBoss** is an enterprise-grade, full-lifecycle hospitality management platform specifically engineered for a single high-end boutique hotel or resort. The solution eliminates reliance on costly third-party Online Travel Agencies (OTAs) by offering a direct-to-consumer booking experience coupled with a comprehensive back-office Property Management System (PMS).

The system consolidates two interconnected applications backed by a single authoritative database and unified API layer:

1. **Customer-Facing Guest Experience Portal**: A visually captivating, conversion-optimized direct booking web application featuring interactive room browsing, dynamic availability searching, seasonal pricing calculations, transparent tax/fee breakdowns, secure payments, and guest self-service booking management.
2. **Admin & Hotel Operations Management Dashboard**: A secure, role-based operations dashboard empowering front-desk staff, reservation agents, housekeepers, and general management with live room status tracking, interactive Gantt availability calendars, walk-in booking creation, automated night audit reporting, guest directory management, and financial reconciliation.

### Operational Philosophy
- **Zero Double-Booking Guarantee**: Absolute booking integrity through database-level row locking, strict date range intersection algorithms, and atomic transactional reservations.
- **Three-Tier Status Decoupling**: Complete separation between *Booking Lifecycle Status*, *Financial Payment Status*, and *Physical Room Operational Status*.
- **Financial Immutability**: All confirmed bookings capture immutable price snapshots (room rates, discounts, taxes, and service charges) to safeguard against retroactive price modifications.
- **Server-Authoritative Rule Enforcement**: The client UI is purely a display layer. All date ranges, capacity limits, cancellation penalties, and financial totals are computed, validated, and enforced exclusively on the backend.

---

## 2. System Architecture & Technology Stack

### 2.1 Technology Architecture Matrix

| Layer | Component | Selected Technology | Technical Rationale & Role |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Web App / Router | Next.js 14.2+ (App Router) | Server-Side Rendering (SSR) for SEO, React Server Components (RSC) for performance, optimized client bundles. |
| **UI Library** | React Runtime | React 18.3+ / TypeScript 5.6+ | Strict type safety across all database models, API payloads, and component props. |
| **Styling & Icons** | Design System | Tailwind CSS 3.4+ & Lucide React | High-performance atomic CSS, bespoke luxury color tokens, modular icon library. |
| **Database & ORM** | Data Persistence | PostgreSQL 15+ via Prisma ORM 5.22+ | ACID compliance, UUID v4 primary keys, strict foreign key constraints, connection pooling (Supabase / Neon ready). |
| **Validation Layer** | Schema Validation | Zod 3.23+ | Shared isomorphic runtime schema validation for query params, forms, and API route payloads. |
| **Authentication** | Identity & Access | JWT (`jose` / `jsonwebtoken`) + HTTP-Only Cookies | Secure, stateless authentication with Role-Based Access Control (RBAC: `ADMIN`, `STAFF`, `CUSTOMER`). |
| **Media Storage** | Cloud Asset Storage | Cloudinary API / AWS S3 / Supabase Storage | Automated WebP conversion, responsive image transformations, multi-CDN caching. |
| **Payment Gateway** | Payment Processing | PayHere Sri Lanka (Primary) / Stripe (Global) | Server-to-server IPN / Webhooks with HMAC-SHA256 signature verification, anti-replay nonces. |
| **Notification Bus** | Transactional Mail | Nodemailer / Resend / SendGrid | HTML email templates with dynamic reservation vouchers, check-in reminders, and receipts. |

### 2.2 Directory & Monorepo Structure

```
booking/
├── prisma/
│   ├── schema.prisma                 # Authoritative Prisma schema & entity definitions
│   ├── seed.mjs                      # Seed script for roles, demo rooms, rates, & admin accounts
│   └── migrations/                   # Tracked relational SQL migrations
├── public/
│   ├── images/                       # Static branding, hero assets, fallback photography
│   └── icons/                        # PWA manifests, favicons, badge assets
├── src/
│   ├── app/
│   │   ├── (admin)/                  # Administrative back-office route group
│   │   │   ├── admin/
│   │   │   │   ├── page.tsx          # Real-time KPI dashboard & operational summary
│   │   │   │   ├── bookings/         # Booking list, calendar, walk-in creation, details modal
│   │   │   │   ├── rooms/            # Physical room CRUD, housekeeping status toggles
│   │   │   │   ├── room-types/       # Room category definitions, base pricing, photo galleries
│   │   │   │   ├── amenities/        # Master amenities dictionary & icon assignments
│   │   │   │   ├── customers/        # Guest CRM directory, stay histories, notes
│   │   │   │   ├── payments/         # Payment transactions, manual receipts, gateway audit
│   │   │   │   ├── reports/          # ADR, RevPAR, Occupancy %, and Financial breakdown reports
│   │   │   │   ├── reviews/          # Guest feedback moderation & publication approvals
│   │   │   │   └── settings/         # Hotel policies, tax rules, check-in/out window configs
│   │   │   └── layout.tsx            # Protected admin layout with sidebar & authorization guard
│   │   ├── (auth)/                   # Authentication route group
│   │   │   ├── login/page.tsx        # Unified customer/staff authentication entry point
│   │   │   └── register/page.tsx     # Customer account registration
│   │   ├── (customer)/               # Authenticated guest route group
│   │   │   ├── dashboard/page.tsx    # Customer portal hub
│   │   │   ├── bookings/page.tsx     # Guest reservation management & cancellation requests
│   │   │   ├── profile/page.tsx      # Personal information, preferences, contact data
│   │   │   └── booking/              # Checkout funnel
│   │   │       ├── checkout/page.tsx # Guest contact form & reservation summary
│   │   │       ├── payment/page.tsx  # Secure gateway redirection / embedded payment modal
│   │   │       └── confirmation/     # Booking confirmation & voucher receipt
│   │   ├── (public)/                 # Public customer-facing marketing & discovery routes
│   │   │   ├── page.tsx              # Luxury landing page (Hero, Search, Featured, Amenities, Gallery)
│   │   │   ├── rooms/
│   │   │   │   ├── page.tsx          # Available rooms listing with dynamic filters
│   │   │   │   └── [slug]/page.tsx   # Granular room details, bed specs, galleries, policies
│   │   │   ├── about/page.tsx        # Hotel heritage, architectural vision, story
│   │   │   └── contact/page.tsx      # Map, direct concierge phone, email, inquiries form
│   │   ├── api/v1/                   # RESTful API route handlers
│   │   │   ├── admin/                # Privileged admin endpoints (KPIs, room ops, overrides)
│   │   │   ├── auth/                 # Sign-in, sign-up, refresh, logout, password reset
│   │   │   ├── bookings/             # Availability check, reservation creation, cancellations
│   │   │   ├── payments/             # Webhook/IPN listener, checkout signature generation
│   │   │   ├── rooms/                # Public room catalog, real-time availability querying
│   │   │   └── upload/               # Cloudinary / S3 presigned upload endpoint
│   │   ├── globals.css               # Global typography, color variables, Tailwind utilities
│   │   ├── layout.tsx                # Root layout with fonts, metadata, and analytics
│   │   ├── not-found.tsx             # Customized luxury 404 handler
│   │   └── error.tsx                 # Global React error boundary with fallback recovery
│   ├── components/                   # Modular UI components
│   │   ├── home/                     # Hero, search bar, room cards, facility grids, footer
│   │   ├── ui/                       # Design system primitives (buttons, inputs, dialogs, badges)
│   │   ├── admin/                    # Data tables, status badges, calendar Gantt grid, metric cards
│   │   └── common/                   # Global header, mobile drawer, modal wrapper, SEO tags
│   ├── config/                       # Application configuration (auth, hotel settings, payment)
│   ├── lib/                          # Core utilities (Prisma client, JWT tokens, password hashing)
│   ├── repositories/                 # Data access layer (Repository pattern isolating DB queries)
│   │   ├── contracts/                # TypeScript interfaces for database decoupling
│   │   └── postgres/                 # Prisma PostgreSQL repository implementations
│   ├── services/                     # Domain business logic (Pricing, Availability, Bookings, Payments)
│   ├── types/                        # Enterprise TypeScript declarations, enums, DTOs
│   └── validations/                  # Strict Zod schemas for input validation
├── .env.example                      # Sanitized environment variable template
├── package.json                      # Dependencies and automation scripts
├── tailwind.config.ts                # Custom colors (Tiffany Teal, Warm Ivory, Slate) & typography
└── tsconfig.json                     # Strict TypeScript compiler configuration
```

---

## 3. Customer-Facing Website Specification

The customer web portal represents the digital flagship of the hotel. It delivers an effortless, ultra-responsive guest booking experience while driving direct conversions.

### 3.1 Page Inventory & Detailed Requirements

#### A. Home Page (`/`)
- **Header & Navigation Bar**:
  - Hotel logo and identity badge.
  - Primary navigation links: *Rooms & Suites*, *Experiences*, *Dining*, *Facilities*, *About Us*, *Contact*.
  - Locale and currency selector (LKR, USD, EUR, GBP).
  - Quick action CTA button: **"Book Now"** (triggers smooth-scroll to search bar or opens modal).
  - Customer authentication indicator: Displays user name with dropdown (*My Bookings*, *Profile*, *Logout*) or *Sign In / Register*.
- **Hero Section**:
  - Full-viewport luxury presentation with high-resolution photography / cinematic video loop.
  - Editorial headline: *"Timeless Hospitality, Reimagined"*.
  - Subheading highlighting property elegance, direct beachfront / mountain location, and concierge service.
  - Secondary CTA: *"Explore Our Accommodations"*.
- **Floating Instant Room Search Bar**:
  - Prominently positioned over the hero fold with glassmorphism or clean elevated card styling.
  - **Check-in & Check-out Date Pickers**: Interactive date range selector with automatic past-date blocking and minimum 1-night stay enforcement.
  - **Guest Selection Dropdown**: Counters for Adults (min 1, max 10) and Children (min 0, max 6).
  - **Room Count Selector**: Configurable 1 to 5 rooms per reservation.
  - **"Check Availability" Action**: Validates inputs via Zod and navigates to `/rooms?checkIn=...&checkOut=...&adults=...&children=...`.
- **Featured Room Showcase**:
  - Curated carousel or 3-column grid highlighting flagship room types (e.g., Deluxe Ocean Suite, Presidential Villa, Superior Garden Room).
  - Display tags: nightly rate, bed configuration, square footage, occupancy capacity, and quick "View Details" trigger.
- **Hotel Facilities & Amenities**:
  - Visual icons and photography for high-value services: Infinity Swimming Pool, Ayurvedic Spa & Wellness, Fine Dining Ocean Restaurant, 24/7 Concierge, Complimentary High-Speed Wi-Fi, Airport Transfers.
- **Visual Hotel Gallery**:
  - Filterable lightbox gallery displaying architecture, interior rooms, culinary creations, and scenic grounds.
- **About the Property**:
  - Narrative on the hotel's heritage, sustainability philosophy, and guest experience commitment.
- **Direct Booking Guarantee Banner**:
  - Reassurance badges: Best Rate Guarantee, Complimentary Flexible Cancellation, Instant Confirmation, Zero Hidden Booking Fees.
- **Comprehensive Footer**:
  - Property address, GPS coordinates, direct phone numbers, email contacts, social media links, newsletter subscription, and legal links (Privacy Policy, Terms of Service, Cancellation Policy).

#### B. Available Rooms Page (`/rooms`)
- **Query Parameter Hydration**: Parses `checkIn`, `checkOut`, `adults`, `children`, and `rooms` directly from the URL.
- **Real-Time Availability Query**: Executes server-side date collision verification against the database.
- **Interactive Multi-Facet Filters**:
  - Filter by Room Category (Standard, Deluxe, Executive, Suite, Villa).
  - Filter by Nightly Price Range slider.
  - Filter by Guest Capacity (1, 2, 3, 4+ guests).
  - Filter by Specific Amenities (Private Pool, Sea View, Balcony, Bathtub, Breakfast Included).
- **Room Result Card Anatomy**:
  - High-definition image carousel with thumbnail navigation.
  - Room type title, short editorial teaser, and floor area ($m^2$ / $ft^2$).
  - Bed type badges (King, Queen, Twin Doubles).
  - Maximum adult and child occupancy indicators.
  - Transparent pricing breakdown: **Nightly Rate** and **Total Price for Selected Dates** (inclusive of calculated taxes/service charges).
  - Remaining available inventory badge (e.g., *"Only 2 rooms remaining for these dates"*).
  - Primary CTA: **"Select Room"** (advances to Room Details or Booking Details).
- **Empty State UX**:
  - Clear, polite empty state if zero rooms meet the exact search criteria.
  - Recommendation engine suggesting alternate dates (+/- 2 days) or alternative room combinations.

#### C. Room Details Page (`/rooms/[slug]`)
- **High-Resolution Media Gallery**: Full-width hero gallery with lightbox expansion and 360-degree virtual tour support where available.
- **Detailed Specification Sheet**:
  - Exact room dimensions, view orientation (Ocean, Garden, City, Pool), floor level.
  - Bed specifications, luxury linen details, and pillow menus.
  - Full catalog of in-room amenities (Espresso machine, smart climate control, minibar, safe, rainfall shower).
- **Dynamic Booking Sidebar (Sticky)**:
  - Date and guest summary with instant re-calculation.
  - Transparent itemized calculation: `Nightly Base Rate × Nights + 10% Service Charge + 15% VAT = Total Payable`.
  - Cancellation terms preview: *"Free cancellation up to 48 hours before check-in"*.
  - Primary CTA: **"Reserve This Room"**.
- **Hotel House Rules & Policies**:
  - Standard check-in time (e.g., 14:00) and check-out time (e.g., 11:00).
  - Pet policies, smoking policies, extra bed charges, and child age restrictions.

#### D. Booking Details & Guest Information Page (`/booking/checkout`)
- **Step 1 of Multi-Step Booking Funnel**:
- **Guest Contact Information Form**:
  - First Name, Last Name (required).
  - Email Address (required, validated format, used for confirmation voucher delivery).
  - Mobile Phone Number (required, international dialing code support).
  - Country / Territory of Residence (required).
- **Stay Verification Card**:
  - Non-editable review of selected Room Type, Check-in Date, Check-out Date, Total Nights, and Guest Count.
- **Special Requests & Add-ons**:
  - Textarea for arrival flight details, dietary preferences, or early check-in requests.
  - Opt-in toggles for add-ons: Airport Shuttle Pickup, Champagne on Arrival, Daily Buffet Breakfast.
- **Transparent Price Breakdown Ledger**:
  - Room subtotal: `LKR X,XXX.XX`
  - Selected add-ons: `LKR X,XXX.XX`
  - Service Charge (10%): `LKR X,XXX.XX`
  - Value Added Tax / Tourism Levy (configured %): `LKR X,XXX.XX`
  - **Net Payable Amount**: `LKR X,XXX.XX`
- **Policy Acceptance Guard**:
  - Mandatory checkbox: *"I have read and agree to the Hotel Booking Terms, Cancellation Policy, and Privacy Notice"*.
- **Client-Side Zod Validation**: Blocks submission and highlights invalid or missing fields before API communication.

#### E. Payment Processing Page (`/booking/payment`)
- **Payment Method Selection**:
  - Online Card Payment (Visa, MasterCard, Amex via PayHere / Stripe).
  - Bank Deposit / Direct Wire Transfer (with automated upload portal for transfer slips).
  - Pay at Hotel / Cash on Arrival (only enabled if configured by hotel policy for specific rate plans).
- **Payment Lifecycle States**:
  - **State: Pending**: Displaying gateway checkout modal or iframe.
  - **State: Processing**: Showing animated spinner and warning: *"Please do not close or refresh this window while we secure your reservation..."*
  - **State: Success**: Immediate transition to Confirmation upon verified backend webhook acknowledgment.
  - **State: Failed**: Clear error message explaining payment decline (e.g., insufficient funds, 3DS authentication failure) with a 1-click **"Retry Payment"** button without losing form progress.
- **Security Safeguard**: Zero storage of raw card numbers, CVVs, or expiration dates on the application server. All processing relies on PCI-DSS Level 1 compliant gateway tokens.

#### F. Booking Confirmation Page (`/booking/confirmation`)
- **Confirmation Voucher & Receipt**:
  - Unique alphanumeric Booking Reference code (e.g., `LK-BK-2026-0842`).
  - Clear **Confirmed** status pill badge with green success accent.
  - QR Code containing encrypted reservation payload for rapid front-desk check-in scanning.
  - Summary of guest details, room details, dates, check-in instructions, and payment receipt.
  - 1-click **"Download PDF Voucher"** and **"Print Confirmation"**.
  - **"Add to Google Calendar / Apple iCal"** direct link generator.
- **Automated Asynchronous Event**: Backend triggers transactional confirmation email with embedded PDF receipt to the guest's verified email address.

#### G. Customer Account & Self-Service Portal (`/dashboard`, `/bookings`, `/profile`)
- **Guest Authentication**:
  - Guest checkout allowed: Unregistered guests can complete a reservation; an account is optionally provisioned using their email.
  - Passwordless Magic Link or Password-based login.
- **Reservation Management**:
  - Tabbed views: *Upcoming Stays*, *Past Stays*, *Cancelled Bookings*.
  - Full details view for any reservation.
  - **Self-Service Cancellation**: Allowed if stay is outside the cancellation penalty window; automatically transitions status to `cancelled`, computes refund eligibility, and notifies front desk.
  - **Profile Customization**: Update address, phone number, passport details, and room preferences (e.g., high floor, extra pillows).

---

## 4. Admin & Staff Property Management Dashboard

The management dashboard (`/admin`) serves as the administrative operating system for hotel staff, enforcing role-based permissions and providing operational oversight.

### 4.1 Staff Roles & Permission Hierarchy

| Role | Access Level | Permitted Operations |
| :--- | :--- | :--- |
| **`ADMIN`** | Full System Ownership | Manage rooms, room types, dynamic pricing rules, staff accounts, tax settings, financial reports, manual payment overrides, and audit logs. |
| **`STAFF` / Receptionist** | Front-Desk Operations | View dashboard, create walk-in bookings, manage check-in/out, assign physical rooms, view guest directory, record manual cash payments. No access to financial tax configuration or user deletion. |
| **`HOUSEKEEPING`** | Housekeeping Console | View daily room cleaning list, toggle room physical state between `AVAILABLE`, `CLEANING`, and `MAINTENANCE`. No access to customer financial records or booking prices. |

### 4.2 Admin Modules & Interface Specifications

#### A. Admin Authentication & Route Protection (`/login`, `/admin/*`)
- Independent, fortified login screen.
- Public self-registration is permanently disabled for staff and administrator roles. Staff accounts can only be provisioned by an existing `ADMIN`.
- Server-side Next.js middleware enforces JWT validation and checks `role.name IN ['ADMIN', 'STAFF']`. Unauthorized requests are redirected to `/login` with an encrypted return-path token.

#### B. Executive Operations Dashboard (`/admin`)
- **Real-Time Operational KPI Cards**:
  - **Occupancy Rate**: Real-time percentage (`Occupied Rooms ÷ Total Clean Rooms × 100`).
  - **Today's Arrivals**: Total guests checking in today + count of pending check-ins.
  - **Today's Departures**: Total guests checking out today + count of remaining departures.
  - **Gross Revenue**: Month-to-date and year-to-date collected revenue in LKR / USD.
  - **Available Rooms**: Number of physical rooms currently ready for immediate occupancy.
- **Front-Desk Operational Alert Center**:
  - Unpaid or partially paid reservations arriving within 24 hours.
  - Overdue check-outs (guests whose checkout time has passed but have not checked out).
  - Rooms currently flagged as `MAINTENANCE` or `OUT_OF_SERVICE`.
- **Live Arrival / Departure Feed**:
  - Interactive table showing Guest Name, Room Type, Room Number, Total Balance, and 1-click **"Check In"** / **"Check Out"** action buttons.

#### C. Comprehensive Booking Management (`/admin/bookings`)
- **Universal Search & Filtering Engine**:
  - Search by Booking Reference, Guest Full Name, Email, or Contact Number.
  - Filter by Booking Status (`pending_payment`, `confirmed`, `checked_in`, `checked_out`, `cancelled`).
  - Filter by Payment Status (`pending`, `paid`, `partially_paid`, `refunded`).
  - Filter by Date Range (Check-in, Check-out, or Creation Date).
- **Walk-in Reservation Creator Modal**:
  - Allows front-desk staff to immediately book an available room for a walk-in guest without third-party redirection.
  - Captures guest identification (National ID / Passport Number), contact info, room assignment, custom negotiated room rate, and payment method (Cash, POS Terminal Card).
- **Reservation Details Drawer / Modal**:
  - Detailed audit trail of all historical updates (who changed dates, who approved payment).
  - Ability to adjust check-in/out dates with automatic price differential calculation.
  - Ability to reassign physical rooms within the same or upgraded room type.
  - Cancellation handler with fee override capabilities for authorized managers.

#### D. Physical Room Management (`/admin/rooms`)
- Distinct separation: **Physical Room** (`101`, `102`, `Villa 3`) belongs to a **Room Type** (`Deluxe Ocean Suite`).
- **Room List & Status Grid**:
  - Displays Room Number, Floor, Room Type, Assigned Status, and Current Guest (if occupied).
  - Operational Status Switcher: Instantly toggle room between `AVAILABLE`, `CLEANING`, `MAINTENANCE`, and `OUT_OF_SERVICE`.
- **Physical Room Creation & Editing**:
  - Assign room number, floor level, custom pricing override (optional), and physical room photos.
  - Conflict prevention: Deleting or deactivating a room is blocked if active or future reservations exist for that specific room ID.

#### E. Room Type Management (`/admin/room-types`)
- Configure standard categories: Standard Double, Deluxe Sea View, Family Suite, Executive Penthouse.
- Fields: Name, Unique URL Slug, Rich Description, Base Price per Night, Max Adults, Max Children, Room Size ($m^2$), Bed Configuration.
- Media Management: Upload and arrange photo galleries with drag-and-drop display order ordering and primary thumbnail selection.
- Amenities Association: Checkbox selector linking master amenities to the room type.

#### F. Interactive Availability Calendar (Gantt Chart View)
- Visual horizontal timeline matrix displaying physical room numbers on the Y-axis and calendar dates on the X-axis.
- Color-coded reservation blocks:
  - Blue: Confirmed Future Reservation.
  - Green: Currently Checked-In Guest.
  - Amber: Pending Confirmation / Hold.
  - Red / Gray: Room Blocked for Scheduled Maintenance.
- Interactive controls: Click reservation block to view details; drag-to-extend dates (with price re-calculation); click empty date cells to trigger immediate walk-in booking creation.

#### G. Front Desk Daily Operations Console
- **Express Check-In Workflow**:
  1. Search guest booking reference or scan voucher QR code.
  2. Verify ID / Passport details.
  3. Collect outstanding balance if payment status is `pending` or `partially_paid`.
  4. Assign clean physical room.
  5. Click **"Complete Check-In"**: System updates booking status to `checked_in`, sets physical room to `OCCUPIED`, and logs front-desk clerk ID and timestamp.
- **Express Check-Out Workflow**:
  1. Inspect incidentals and mini-bar consumption.
  2. Add incidental charges to the final folio if applicable.
  3. Settle balance and issue official VAT tax receipt.
  4. Click **"Complete Check-Out"**: System updates booking status to `checked_out`, automatically changes physical room status to `CLEANING`, and sends automated post-stay survey email.

#### H. Guest Relationship Management (CRM) (`/admin/customers`)
- Searchable directory of all past and registered guests.
- Customer Stay Profile: Total lifetime stays, total revenue contribution, cancellation frequency, and internal staff notes (e.g., *"VIP guest, allergic to feathers, prefers high floor"*).
- Compliance: Full data export and GDPR/Privacy deletion request workflows.

#### I. Payments, Invoicing & Refunds Management (`/admin/payments`)
- Authoritative ledger of all payment transactions across online gateways, bank transfers, and cash payments.
- Gateway reconciliation inspector: Displays transaction IDs, PayHere order IDs, raw webhook payloads, and timestamps.
- **Refund Management Action**: Initiates full or partial refunds directly through the payment gateway API or records manual refunds with mandatory administrative justification.

#### J. Pricing Rules & Hotel Policy Management (`/admin/settings`)
- **Global Hotel Parameters**: Hotel Legal Name, Registration Number, Check-In Time (default: 14:00), Check-Out Time (default: 11:00), Timezone (`Asia/Colombo`), Base Currency (`LKR`).
- **Tax & Fee Configuration**: Configurable percentages for Service Charge (e.g., 10%) and Government Value Added Tax / Tourism Development Levy (e.g., 15%).
- **Cancellation Policy Rules**:
  - Free cancellation window threshold (e.g., 48 hours prior to check-in).
  - Late cancellation penalty rate (e.g., 100% of first night or 50% of total reservation).
  - No-show penalty policy.

#### K. Hospitality Financial & Operational Reports (`/admin/reports`)
- **Revenue & ADR Report**: Computes Total Room Revenue, Average Daily Rate ($ADR = \frac{\text{Room Revenue}}{\text{Rooms Sold}}$), and Revenue Per Available Room ($RevPAR = \frac{\text{Room Revenue}}{\text{Total Available Rooms}}$).
- **Occupancy Trends**: Daily, weekly, and monthly occupancy graphs.
- **Payment Method Distribution**: Pie-chart analysis of PayHere Card vs Bank Wire vs Cash.
- **Data Export**: 1-click export of financial reports and guest registries to CSV / Excel for external accounting integration.

---

## 5. Booking Lifecycle & Business Rules Engine

### 5.1 The Three Decoupled Status Taxonomies

To prevent catastrophic system bugs (e.g., a room marked unavailable simply because a guest paid, or a room marked clean when a cancelled booking had already checked in), HotelBoss enforces **three strictly isolated status categories**:

```
+---------------------------------------------------------------------------------+
|                               HOTELBOSS STATUS ARCHITECTURE                     |
+---------------------------------------------------------------------------------+
|                                                                                 |
|  1. BOOKING STATUS (Reservation Lifecycle)                                      |
|     [pending_payment] -> [pending_confirmation] -> [confirmed]                  |
|     -> [checked_in]   -> [checked_out]                                          |
|     -> [cancelled]    -> [no_show]               -> [expired]                   |
|                                                                                 |
|  2. PAYMENT STATUS (Financial Settlement)                                       |
|     [pending]         -> [processing]           -> [paid]                       |
|     -> [partially_paid] -> [failed]             -> [refunded]                   |
|     -> [partially_refunded]                                                     |
|                                                                                 |
|  3. ROOM STATUS (Physical Space & Housekeeping)                                 |
|     [available]       -> [occupied]             -> [cleaning]                   |
|     -> [maintenance]  -> [out_of_service]                                       |
|                                                                                 |
+---------------------------------------------------------------------------------+
```

### 5.2 Booking Status State Machine & Allowed Transitions

| Initial State | Target State | Triggering Condition & Required Authority |
| :--- | :--- | :--- |
| `pending_payment` | `confirmed` | Payment gateway successfully verifies 100% or required deposit via signed webhook callback. |
| `pending_payment` | `pending_confirmation` | Guest selected "Bank Wire Transfer" or "Pay on Arrival"; awaiting front-desk validation. |
| `pending_payment` | `expired` | Temporary 15-minute lock timer elapses without successful payment gateway callback. |
| `pending_confirmation` | `confirmed` | Front desk verifies bank deposit slip in management dashboard and marks payment received. |
| `pending_confirmation` | `cancelled` | Verification period expires or guest cancels transfer request. |
| `confirmed` | `checked_in` | Front desk executes guest arrival check-in on the scheduled check-in date. |
| `confirmed` | `cancelled` | Customer cancels reservation online or front desk processes authorized cancellation. |
| `confirmed` | `no_show` | Guest fails to arrive by the designated no-show cut-off time (e.g., 23:59 on arrival date). |
| `checked_in` | `checked_out` | Front desk settles final folio balance and completes guest departure process. |
| `checked_in` | `cancelled` | **DISALLOWED**. Checked-in reservations cannot be cancelled; they must be checked out or adjusted. |
| `checked_out` | *Any* | **TERMINAL STATE**. Closed reservation records cannot transition to active states. |
| `cancelled` | *Any* | **TERMINAL STATE**. Cancelled bookings cannot be reactivated; a new booking must be created. |
| `expired` | *Any* | **TERMINAL STATE**. Expired temporary holds release inventory immediately. |

### 5.3 15 Inviolable Business Rules

1. **Date Order Validation**: `checkOutDate` must strictly exceed `checkInDate` by at least 1 calendar night ($checkOut - checkIn \ge 1\text{ day}$). Same-day check-in and check-out is rejected for overnight reservations.
2. **Prohibition of Past Dates**: Check-in dates for new public bookings cannot occur in the past relative to the hotel's local timezone (`Asia/Colombo`).
3. **Strict Occupancy Ceilings**: For any room type, total guests cannot exceed rated capacity ($adults \le maxAdults$ and $adults + children \le maxAdults + maxChildren$).
4. **Complete Date Range Availability**: A room is available for a requested window $[D_{in}, D_{out})$ if and only if **zero** active bookings or maintenance blocks intersect with that range.
5. **No Overlapping Room Assignments**: Two reservations cannot be assigned to the same physical room ID if their date intervals overlap:
   $$\text{Collision} \iff \max(CheckIn_A, CheckIn_B) < \min(CheckOut_A, CheckOut_B)$$
6. **Concurrency Race-Condition Elimination**: Multiple customers attempting to book the final available room type concurrently are serialized using database-level pessimistic locking (`SELECT ... FOR UPDATE`) or serializable transactions.
7. **Temporary Inventory Lock Expiration**: When a customer initiates payment, inventory is placed on hold under `pending_payment` with an expiration timestamp ($T + 15\text{ minutes}$). If unconfirmed at expiration, background workers or query filters treat the room as available.
8. **Server-Side Authoritative Pricing**: The backend recalculates room base rates, night counts, taxes, and service charges directly from database rate tables. Client-provided prices are completely discarded.
9. **Immutable Financial Snapshotting**: Upon confirmation, the booking record stores a permanent snapshot of `subTotal`, `taxAmount`, `serviceCharge`, and `totalAmount` in decimal format. Subsequent room price adjustments will not alter existing booking contracts.
10. **Verified Webhook Payment Confirmation**: Payments are marked `COMPLETED` / `paid` exclusively upon successful verification of the gateway's cryptographically signed server-to-server webhook (e.g., PayHere MD5/HMAC-SHA256 signature). Client-side redirection URLs are never trusted for payment confirmation.
11. **Idempotent Webhook Ingestion**: Ingesting duplicate payment webhook notifications (due to network retries) must not generate duplicate payment records or double-confirm bookings. Every gateway transaction reference is unique and validated prior to database insertion.
12. **Automated Cancellation Policy Enforcement**: Cancellation requests automatically calculate refund eligibility against configured policy rules:
    - If $(\text{CheckIn} - \text{CancellationTime}) \ge 48\text{ hours}$, 100% refund is authorized.
    - If $(\text{CheckIn} - \text{CancellationTime}) < 48\text{ hours}$, first night penalty is withheld.
13. **Maintenance Block Supremacy**: If a physical room is flagged as `MAINTENANCE` or `OUT_OF_SERVICE`, it is excluded from search inventory regardless of whether another booking was cancelled or checked out.
14. **Decoupled Housekeeping Workflow**: Guest checkout immediately transitions physical room status to `CLEANING`. Only housekeeping or front-desk staff can explicitly inspect and return the room to `AVAILABLE`.
15. **Timezone Authority**: All date calculations, midnight audit jobs, check-in cutoffs, and timestamp comparisons are evaluated in the hotel's official local timezone (`Asia/Colombo`), regardless of user browser timezone.

---

## 6. Database Architecture & Data Dictionary

The persistence layer is architected for PostgreSQL (fully compatible with Supabase, AWS RDS, or local Docker environments). It utilizes Prisma ORM with strict UUID v4 identifiers, foreign key cascades, and composite indexes.

### 6.1 Database Entity Relationship Schema

```
+----------------------------------------------------------------------------------------------------+
|                                    HOTELBOSS RELATIONAL SCHEMA                                     |
+----------------------------------------------------------------------------------------------------+

     +-----------------------+                    +-------------------------+
     |        roles          |                    |          users          |
     +-----------------------+                    +-------------------------+
     | id (UUID, PK)         |<-------------------| id (UUID, PK)           |
     | name (RoleType, UK)   |                    | roleId (UUID, FK)       |
     | description (Text)    |                    | email (VarChar, UK)     |
     | createdAt (Timestamp) |                    | passwordHash (VarChar)  |
     +-----------------------+                    | firstName (VarChar)     |
                                                  | lastName (VarChar)      |
     +-----------------------+                    | phoneNumber (VarChar)   |
     |      room_types       |                    +-------------------------+
     +-----------------------+                                 |
     | id (UUID, PK)         |<---------+                      | 1:N
     | name (VarChar, UK)    |          |                      v
     | slug (VarChar, UK)    |          |         +-------------------------+
     | description (Text)    |          |         |        bookings         |
     | basePrice (Decimal)   |          |         +-------------------------+
     | maxAdults (Int)       |          |         | id (UUID, PK)           |
     | maxChildren (Int)     |          |         | bookingNumber (VarChar) |
     | sizeSqM (Int)         |          |         | userId (UUID, FK)       |
     | bedType (VarChar)     |          |         | roomId (UUID, FK)       |
     +-----------------------+          |         | checkInDate (Date)      |
                 |                      |         | checkOutDate (Date)     |
                 | 1:N                  |         | adults (Int)            |
                 v                      |         | children (Int)          |
     +-----------------------+          |         | totalNights (Int)       |
     |         rooms         |          |         | subTotal (Decimal)      |
     +-----------------------+          |         | taxAmount (Decimal)     |
     | id (UUID, PK)         |          |         | serviceCharge (Decimal) |
     | roomTypeId (UUID, FK) |----------+         | totalAmount (Decimal)   |
     | roomNumber (VarChar)  |                    | status (BookingStatus)  |
     | floor (Int)           |                    | cancelledAt (Timestamp) |
     | status (RoomStatus)   |                    +-------------------------+
     | customPrice (Decimal) |                                 |
     +-----------------------+                                 | 1:N
           |           |                                       v
       1:N |       1:N |                          +-------------------------+
           v           v                          |        payments         |
   +-------------+  +---------------+             +-------------------------+
   | room_images |  | room_amenities|             | id (UUID, PK)           |
   +-------------+  +---------------+             | bookingId (UUID, FK)    |
   | id (PK)     |  | id (PK)       |             | transactionId (VarChar) |
   | roomId (FK) |  | roomId (FK)   |             | gateway (VarChar)       |
   | imageUrl    |  | amenityId (FK)|             | amount (Decimal)        |
   | isFeatured  |  +---------------+             | status (PaymentStatus)  |
   +-------------+          |                     | paidAt (Timestamp)      |
                            | N:1                 +-------------------------+
                            v
                    +---------------+
                    |   amenities   |
                    +---------------+
                    | id (UUID, PK) |
                    | name (UK)     |
                    | icon (VarChar)|
                    +---------------+
```

### 6.2 Multi-Room Booking Architecture (Advanced Expansion)
To support corporate retreats, families, and tour groups booking multiple physical rooms under a single customer transaction and master folio, the architecture provides a clean extension path via a `booking_rooms` junction model:

```prisma
model BookingRoom {
  id              String       @id @default(uuid())
  bookingId       String
  booking         Booking      @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  roomId          String
  room            Room         @relation(fields: [roomId], references: [id])
  roomPricePerNight Decimal    @db.Decimal(10, 2)
  roomTotal       Decimal      @db.Decimal(10, 2)
  assignedGuestName String?
  
  @@unique([bookingId, roomId])
  @@map("booking_rooms")
}
```

### 6.3 Data Dictionary & Table Specifications

#### 1. Table: `roles`
Stores administrative and operational system permissions.
- `id` (UUID, Primary Key, Default: `uuid()`).
- `name` (Enum `RoleType`: `CUSTOMER`, `ADMIN`, `STAFF`, `HOUSEKEEPING`, Unique).
- `description` (VarChar 255, Nullable).
- `createdAt`, `updatedAt` (Timestamps).

#### 2. Table: `users`
Master identity directory for customers, staff, and administrators.
- `id` (UUID, Primary Key).
- `roleId` (UUID, Foreign Key referencing `roles.id`, Indexed).
- `email` (VarChar 255, Unique, Indexed).
- `passwordHash` (VarChar 255, Bcrypt or Argon2 hash).
- `firstName` (VarChar 100).
- `lastName` (VarChar 100).
- `phoneNumber` (VarChar 30, Nullable).
- `country` (VarChar 100, Nullable).
- `avatarUrl` (VarChar 500, Nullable).
- `createdAt`, `updatedAt` (Timestamps).

#### 3. Table: `room_types`
Configurable marketing categories representing tiers of accommodations.
- `id` (UUID, Primary Key).
- `name` (VarChar 100, Unique, e.g., *"Deluxe Ocean View"*).
- `slug` (VarChar 120, Unique, Indexed, e.g., `"deluxe-ocean-view"`).
- `description` (Text).
- `basePrice` (Decimal 10, 2, Standard base price per night).
- `maxAdults` (Integer, Default: 2).
- `maxChildren` (Integer, Default: 1).
- `sizeSqM` (Integer, Square meters).
- `bedType` (VarChar 50, e.g., *"1 King Bed"* or *"2 Twin Beds"*).
- `createdAt`, `updatedAt` (Timestamps).

#### 4. Table: `rooms`
Individual physical rooms in the hotel building.
- `id` (UUID, Primary Key).
- `roomTypeId` (UUID, Foreign Key referencing `room_types.id`, Indexed).
- `roomNumber` (VarChar 20, Unique, Indexed, e.g., `"301"`, `"Villa A"`).
- `floor` (Integer, Default: 1).
- `status` (Enum `RoomStatus`: `AVAILABLE`, `OCCUPIED`, `CLEANING`, `MAINTENANCE`, `OUT_OF_SERVICE`).
- `customPrice` (Decimal 10, 2, Nullable price override).
- `createdAt`, `updatedAt` (Timestamps).

#### 5. Table: `room_images`
High-resolution photos associated with physical rooms or room types.
- `id` (UUID, Primary Key).
- `roomId` (UUID, Foreign Key referencing `rooms.id`, OnDelete: Cascade).
- `imageUrl` (VarChar 1000).
- `altText` (VarChar 255, Nullable).
- `isFeatured` (Boolean, Default: `false`).
- `displayOrder` (Integer, Default: 0).

#### 6. Table: `amenities` & `room_amenities`
Catalog of facilities linked to rooms via a many-to-many relationship.
- `amenities.id` (UUID, PK), `name` (Unique, VarChar 100), `icon` (Lucide icon identifier), `category` (VarChar 50).
- `room_amenities.id` (UUID, PK), `roomId` (FK), `amenityId` (FK), Unique constraint on `[roomId, amenityId]`.

#### 7. Table: `bookings`
Core reservation records and financial snapshots.
- `id` (UUID, Primary Key).
- `bookingNumber` (VarChar 50, Unique, Indexed, e.g., `"LK-BK-2026-0042"`).
- `userId` (UUID, Foreign Key referencing `users.id`, Indexed).
- `roomId` (UUID, Foreign Key referencing `rooms.id`, Indexed).
- `checkInDate` (Date, Indexed).
- `checkOutDate` (Date, Indexed).
- `adults` (Integer, Default: 1).
- `children` (Integer, Default: 0).
- `totalNights` (Integer).
- `currency` (VarChar 10, Default: `"LKR"`).
- `subTotal` (Decimal 10, 2).
- `taxAmount` (Decimal 10, 2).
- `serviceCharge` (Decimal 10, 2).
- `totalAmount` (Decimal 10, 2).
- `status` (Enum `BookingStatus`: `PENDING`, `CONFIRMED`, `CHECKED_IN`, `CHECKED_OUT`, `CANCELLED`, `EXPIRED`, `NO_SHOW`).
- `specialRequests` (Text, Nullable).
- `cancelledAt` (Timestamp, Nullable).
- `cancellationReason` (VarChar 500, Nullable).
- `createdAt`, `updatedAt` (Timestamps).

#### 8. Table: `payments`
Financial transactions and gateway receipts.
- `id` (UUID, Primary Key).
- `bookingId` (UUID, Foreign Key referencing `bookings.id`, OnDelete: Cascade, Indexed).
- `transactionId` (VarChar 100, Unique, Nullable, Indexed).
- `gateway` (VarChar 50, e.g., `"payhere"`, `"stripe"`, `"cash"`, `"bank_transfer"`).
- `amount` (Decimal 10, 2).
- `currency` (VarChar 10, Default: `"LKR"`).
- `status` (Enum `PaymentStatus`: `PENDING`, `COMPLETED`, `FAILED`, `REFUNDED`).
- `paymentMethod` (VarChar 50, e.g., `"VISA"`, `"MASTERCARD"`).
- `gatewayPayload` (JSONB, Full raw response payload for audits).
- `paidAt` (Timestamp, Nullable).
- `createdAt`, `updatedAt` (Timestamps).

#### 9. Table: `notifications`
Audit log of all outbound emails, SMS, and operational alert dispatches.
- `id` (UUID, PK), `userId` (FK), `type` (Enum), `title`, `message`, `isRead` (Boolean), `metadata` (JSONB), `createdAt`.

---

## 7. UI/UX Design System & Brand Identity

### 7.1 Visual Brand Persona: "Tiffany Coastal Luxury"
The design system combines high-end editorial aesthetics with modern web usability, inspired by luxury boutique properties such as Tiffany Hotels & Resorts and Aman.

- **Atmosphere**: Serene, expansive, clean, and deeply prestigious.
- **Visual Texture**: Delicate borders (1px gold/teal), subtle glassmorphism on floating search bars, refined typography, and immersive imagery.

### 7.2 Color Palette Specifications

```css
:root {
  /* Primary Brand: Tiffany Teal */
  --primary-teal: #0A8080;
  --primary-teal-hover: #086B6B;
  --primary-teal-light: #E6F3F3;
  --primary-teal-glow: rgba(10, 128, 128, 0.15);

  /* Secondary Accent: Champagne Gold */
  --accent-gold: #B89758;
  --accent-gold-hover: #A38446;
  --accent-gold-light: #F7F3EB;

  /* Surfaces & Backgrounds */
  --surface-canvas: #FBF9F5;      /* Warm Ivory */
  --surface-card: #FFFFFF;        /* Pure Crisp White */
  --surface-dark: #0F172A;        /* Deep Midnight Slate */
  --surface-admin-sidebar: #090D16;

  /* Typography Colors */
  --text-headline: #181A1D;      /* Deep Charcoal */
  --text-body: #4A5568;          /* Muted Slate */
  --text-muted: #718096;         /* Secondary Silver */

  /* Operational Status Colors */
  --status-success: #10B981;     /* Confirmed / Available */
  --status-warning: #F59E0B;     /* Pending / Cleaning */
  --status-danger: #EF4444;      /* Cancelled / Out of Service */
  --status-info: #3B82F6;        /* Checked In / Processing */
}
```

### 7.3 Typography Pairing
- **Headings & Display**: Serif luxury font — `Playfair Display` or `Cormorant Garamond` (weights: 500, 600, 700). Evokes editorial travel magazines.
- **Body & UI Elements**: Clean geometric sans-serif — `Plus Jakarta Sans` or `Inter` (weights: 400, 500, 600). Ensures readability on mobile reservation tables and checkout forms.

---

## 8. Security, Concurrency & Reliability Architecture

### 8.1 Zero-Trust Authorization & Role-Based Middleware
1. **Server-Side Token Verification**: Authentication is verified via HTTP-Only, Secure, `SameSite=Strict` cookies. Tokens cannot be accessed via JavaScript (`XSS-proof`).
2. **Path Authorization Matrix**:
   - `/admin/*` routes reject any token without `role === 'ADMIN'` or `role === 'STAFF'`.
   - Sensitive admin actions (e.g., changing tax configuration, viewing gross revenue, editing staff roles) reject any token without `role === 'ADMIN'`.
   - `/api/v1/admin/*` endpoints replicate role checks at the route handler layer.

### 8.2 Database Concurrency & Race-Condition Prevention
During peak booking periods (e.g., seasonal holidays), multiple concurrent users may attempt to book the final available room. HotelBoss prevents race conditions through **Atomic Transactional Isolation**:

```typescript
// Availability Reservation Transaction with Row Locking
await prisma.$transaction(async (tx) => {
  // 1. Query physical rooms of requested RoomType not colliding with the date range
  const availableRooms = await tx.$queryRaw<Room[]>`
    SELECT r.* FROM rooms r
    WHERE r."roomTypeId" = ${roomTypeId}
      AND r."status" = 'AVAILABLE'
      AND r.id NOT IN (
        SELECT b."roomId" FROM bookings b
        WHERE b.status IN ('CONFIRMED', 'CHECKED_IN', 'PENDING')
          AND NOT (b."checkOutDate" <= ${checkInDate} OR b."checkInDate" >= ${checkOutDate})
      )
    FOR UPDATE SKIP LOCKED
    LIMIT 1;
  `;

  if (!availableRooms || availableRooms.length === 0) {
    throw new Error("ERR_ROOM_UNAVAILABLE: Room was secured by another guest.");
  }

  const selectedRoom = availableRooms[0];

  // 2. Insert Booking Record under locked transaction
  return await tx.booking.create({
    data: {
      bookingNumber: generateBookingReference(),
      userId,
      roomId: selectedRoom.id,
      checkInDate,
      checkOutDate,
      adults,
      children,
      totalNights,
      subTotal,
      taxAmount,
      serviceCharge,
      totalAmount,
      status: "PENDING",
    },
  });
});
```

### 8.3 Input Sanitation & Defense in Depth
- **SQL Injection Prevention**: Prisma ORM uses parameterized queries exclusively. Raw queries utilize template tags preventing SQL concatenation.
- **Rate Limiting**: Public API routes (`/api/v1/bookings`, `/api/v1/auth/login`) employ IP-based sliding window rate limiters (e.g., maximum 5 login attempts per minute) to thwart credential stuffing.
- **Audit Logging**: Any administrative change to room status, booking dates, or manual payment overrides writes an immutable entry into an operational audit trail.

---

## 9. Payment Gateway & Webhook Reconciliation Engine

### 9.1 PayHere Sri Lanka Integration Architecture
The primary gateway for Sri Lanka transactions is **PayHere**, supporting Visa, MasterCard, Amex, eZ Cash, and mCash.

#### A. Gateway Initiation Flow
1. Customer initiates checkout on `/booking/payment`.
2. Backend verifies reservation eligibility and calculates authoritative amounts.
3. Backend generates a cryptographically signed checkout payload:
   ```
   hash = UPPERCASE(MD5(merchant_id + order_id + amountFormatted + currency + UPPERCASE(MD5(merchant_secret))))
   ```
4. Client launches the PayHere Checkout modal with the signed hash.

#### B. Asynchronous Webhook (IPN) Reconciliation
- PayHere delivers a server-to-server POST request to `/api/v1/payments/payhere-ipn`.
- **Signature Verification**:
  ```typescript
  const localMd5 = crypto
    .createHash("md5")
    .update(merchant_id + order_id + payhere_amount + payhere_currency + status_code + md5Secret)
    .digest("hex")
    .toUpperCase();

  if (localMd5 !== md5sig) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  ```
- **Status Code Mapping**:
  - `status_code === 2`: Payment Successful $\rightarrow$ Transition booking to `CONFIRMED`, payment to `COMPLETED`, trigger confirmation email.
  - `status_code === 0`: Payment Pending $\rightarrow$ Keep booking `PENDING`.
  - `status_code === -1` / `-2`: Cancelled or Failed $\rightarrow$ Update payment status to `FAILED`.

---

## 10. Transactional Email & Notification Pipeline

### 10.1 Automated Email Touchpoints

| Trigger Event | Recipient | Content & Voucher Deliverables |
| :--- | :--- | :--- |
| **Booking Confirmed** | Customer | Booking Reference, QR code check-in voucher, itemized receipt, hotel address, directions, check-in instructions. |
| **Admin Booking Alert** | Front Desk | Instant notification of new confirmed booking with guest name, room assignment, and arrival date. |
| **Booking Cancelled** | Customer & Admin | Cancellation confirmation, policy breakdown, refund receipt if applicable. |
| **Check-in Reminder (T-24h)**| Customer | Welcome message, local weather forecast, transportation booking link, concierge contact. |

---

## 11. Visual System Workflows & Mermaid Diagrams

### 11.1 End-to-End System Architecture

```mermaid
graph TD
    subgraph ClientLayer["Frontend Presentation Layer (Next.js 14)"]
        PublicApp["Customer Public Portal<br/>(Rooms, Details, Search, Gallery)"]
        GuestApp["Customer Account Hub<br/>(Bookings, Profile, Self-Cancel)"]
        AdminApp["Admin PMS Dashboard<br/>(Front Desk, Rooms, Reports)"]
    end

    subgraph SecurityLayer["Security & Routing Gateway"]
        MW["Next.js Edge Middleware<br/>(JWT & RBAC Role Guard)"]
        RateLimit["Rate Limiting & Sanitation"]
    end

    subgraph ApiLayer["API Route Handlers (/api/v1)"]
        AuthApi["/auth (JWT / Passwords)"]
        RoomApi["/rooms (Availability Engine)"]
        BookingApi["/bookings (Transactional Booking)"]
        PaymentApi["/payments (Webhook Listener)"]
        AdminApi["/admin (Staff Operations)"]
    end

    subgraph ServiceLayer["Domain Business Logic Services"]
        AvailSvc["AvailabilityService"]
        PriceSvc["PricingService"]
        BookSvc["BookingService"]
        PaySvc["PaymentService"]
        MailSvc["NotificationService"]
    end

    subgraph PersistenceLayer["Data & Cloud Infrastructure"]
        DB[("PostgreSQL Database<br/>(Prisma ORM / Supabase)")]
        Storage["Cloudinary / S3<br/>(Room Photography)"]
        PaymentGW["PayHere Sri Lanka / Stripe<br/>(Payment Processing)"]
        SMTP["Email Gateway<br/>(Resend / Nodemailer)"]
    end

    PublicApp --> MW
    GuestApp --> MW
    AdminApp --> MW
    MW --> RateLimit
    RateLimit --> ApiLayer

    BookingApi --> BookSvc
    BookingApi --> AvailSvc
    BookingApi --> PriceSvc
    PaymentApi --> PaySvc
    RoomApi --> AvailSvc

    BookSvc --> DB
    AvailSvc --> DB
    PaySvc --> DB
    PaySvc --> PaymentGW
    BookSvc --> MailSvc
    MailSvc --> SMTP
    AdminApi --> Storage
```

### 11.2 Customer Booking Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Customer / Guest
    participant Web as Next.js Web App
    participant API as /api/v1/bookings
    participant DB as PostgreSQL (Prisma)
    participant GW as PayHere Gateway
    participant Mail as Notification Service

    Guest->>Web: Selects Dates & Room Type
    Web->>API: GET /api/v1/rooms?checkIn=...&checkOut=...
    API->>DB: Query non-colliding available physical rooms
    DB-->>API: List of available rooms
    API-->>Web: Displays Available Rooms & Pricing
    Guest->>Web: Selects Room & Enters Guest Details
    Guest->>Web: Clicks "Confirm & Proceed to Payment"
    Web->>API: POST /api/v1/bookings (Create Reservation)
    
    critical Atomic Lock & Create
        API->>DB: BEGIN TRANSACTION (SELECT FOR UPDATE)
        API->>DB: Verify zero overlap on physical room
        API->>DB: INSERT Booking (status: PENDING)
        API->>DB: COMMIT TRANSACTION
    end

    API-->>Web: Returns Booking ID & Gateway Payment Hash
    Web->>GW: Launches PayHere Checkout Modal
    Guest->>GW: Submits Card Details & 3DS Verification
    GW-->>Guest: Displays Gateway Success Screen
    
    par Asynchronous Webhook Verification
        GW->>API: POST /api/v1/payments/payhere-ipn (Server-to-Server)
        API->>API: Verify MD5 / HMAC Signature & Payment Amount
        API->>DB: UPDATE Payment (status: COMPLETED)
        API->>DB: UPDATE Booking (status: CONFIRMED)
        API->>Mail: Trigger Booking Confirmation Email with PDF Voucher
        Mail-->>Guest: Delivers Email with Booking Reference & QR Code
    and Frontend Redirection
        GW-->>Web: Redirects to /booking/confirmation?ref=LK-BK-...
        Web->>API: GET /api/v1/bookings/confirmation
        API-->>Web: Returns Confirmed Booking Voucher
        Web-->>Guest: Displays Luxury Voucher & Download Actions
    end
```

### 11.3 Admin Front-Desk & Room Operations Workflow

```mermaid
flowchart TD
    Start([Guest Arrives at Hotel]) --> FrontDesk[Front Desk Receptionist]
    FrontDesk --> SearchBooking[Search Booking Reference / Scan QR Code]
    SearchBooking --> Found{Booking Found?}
    
    Found -- No --> WalkIn[Create Walk-in Booking via Admin Form]
    WalkIn --> CheckAvail[Verify Room Availability]
    CheckAvail --> SettlePayment[Collect Cash or Card via POS]
    
    Found -- Yes --> CheckStatus{Current Status?}
    
    CheckStatus -- Confirmed --> InspectPayment{Payment Completed?}
    InspectPayment -- No --> CollectBalance[Collect Outstanding Folio Balance]
    CollectBalance --> MarkPaid[Update Payment to COMPLETED]
    MarkPaid --> CheckRoomClean{Room Status = AVAILABLE?}
    InspectPayment -- Yes --> CheckRoomClean
    
    CheckRoomClean -- No / Cleaning --> AssignAlternate[Reassign to Equivalent Clean Room]
    AssignAlternate --> ExecuteCheckIn[Click 'Check In' in Admin Dashboard]
    CheckRoomClean -- Yes --> ExecuteCheckIn
    
    ExecuteCheckIn --> SystemUpdate[System Updates:<br/>1. Booking status -> CHECKED_IN<br/>2. Physical Room status -> OCCUPIED<br/>3. Log timestamp & clerk ID]
    SystemUpdate --> IssueKey[Issue Physical Key Card to Guest]
    
    IssueKey --> StayPeriod[Guest Enjoys Stay]
    StayPeriod --> Departure[Guest Departs / Check-Out]
    
    Departure --> InspectFolio[Check Incidentals & Mini-Bar Charges]
    InspectFolio --> SettleFinal[Settle Final Invoice & Issue VAT Bill]
    SettleFinal --> ExecuteCheckOut[Click 'Check Out' in Admin Dashboard]
    
    ExecuteCheckOut --> PostCheckoutUpdate[System Updates:<br/>1. Booking status -> CHECKED_OUT<br/>2. Physical Room status -> CLEANING<br/>3. Housekeeping Alert Dispatched]
    PostCheckoutUpdate --> Housekeeping[Housekeeping Staff Cleans Room]
    Housekeeping --> CleanComplete[Housekeeping Marks Room 'AVAILABLE']
    CleanComplete --> End([Room Ready for Next Guest])
```

### 11.4 Database Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    roles ||--o{ users : "assigns"
    users ||--o{ bookings : "places"
    users ||--o{ reviews : "writes"
    users ||--o{ notifications : "receives"
    
    room_types ||--o{ rooms : "categorizes"
    rooms ||--o{ room_images : "contains"
    rooms ||--o{ room_amenities : "features"
    amenities ||--o{ room_amenities : "referenced_in"
    
    rooms ||--o{ bookings : "allocated_to"
    bookings ||--o{ payments : "settled_by"
    bookings ||--o| reviews : "generates"

    roles {
        uuid id PK
        string name UK "CUSTOMER | ADMIN | STAFF | HOUSEKEEPING"
        string description
        timestamp createdAt
    }

    users {
        uuid id PK
        uuid roleId FK
        string email UK
        string passwordHash
        string firstName
        string lastName
        string phoneNumber
        string country
        timestamp createdAt
    }

    room_types {
        uuid id PK
        string name UK
        string slug UK
        text description
        decimal basePrice
        int maxAdults
        int maxChildren
        int sizeSqM
        string bedType
    }

    rooms {
        uuid id PK
        uuid roomTypeId FK
        string roomNumber UK
        int floor
        string status "AVAILABLE | OCCUPIED | CLEANING | MAINTENANCE"
        decimal customPrice
    }

    amenities {
        uuid id PK
        string name UK
        string icon
        string category
    }

    room_amenities {
        uuid id PK
        uuid roomId FK
        uuid amenityId FK
    }

    room_images {
        uuid id PK
        uuid roomId FK
        string imageUrl
        boolean isFeatured
        int displayOrder
    }

    bookings {
        uuid id PK
        string bookingNumber UK
        uuid userId FK
        uuid roomId FK
        date checkInDate
        date checkOutDate
        int adults
        int children
        int totalNights
        decimal subTotal
        decimal taxAmount
        decimal serviceCharge
        decimal totalAmount
        string status "PENDING | CONFIRMED | CHECKED_IN | CHECKED_OUT | CANCELLED"
        string specialRequests
        timestamp cancelledAt
    }

    payments {
        uuid id PK
        uuid bookingId FK
        string transactionId UK
        string gateway
        decimal amount
        string currency
        string status "PENDING | COMPLETED | FAILED | REFUNDED"
        string paymentMethod
        jsonb gatewayPayload
        timestamp paidAt
    }

    reviews {
        uuid id PK
        uuid userId FK
        uuid bookingId FK
        int rating
        string title
        text comment
        boolean isApproved
    }

    notifications {
        uuid id PK
        uuid userId FK
        string type
        string title
        string message
        boolean isRead
        jsonb metadata
    }
```

### 11.5 Booking Lifecycle State Transition Diagram

```mermaid
stateDiagram-v2
    [*] --> pending_payment: Guest selects room & clicks Book Now

    pending_payment --> confirmed: Payment Gateway Webhook confirms paid (100% or deposit)
    pending_payment --> pending_confirmation: Guest selects Bank Transfer / Cash on Arrival
    pending_payment --> expired: 15-Minute Payment Timeout elapses (Inventory unlocked)
    pending_payment --> cancelled: Guest cancels payment attempt

    pending_confirmation --> confirmed: Front Desk verifies bank slip / approves reservation
    pending_confirmation --> cancelled: Bank slip invalid / Guest cancels request

    confirmed --> checked_in: Front Desk executes arrival check-in on arrival date
    confirmed --> cancelled: Guest or Admin cancels per cancellation policy
    confirmed --> no_show: Guest fails to arrive by cutoff time (23:59)

    checked_in --> checked_out: Front Desk settles final bill & completes check-out

    cancelled --> [*]: Terminal State (Room released immediately)
    no_show --> [*]: Terminal State (Room released, penalty applied)
    expired --> [*]: Terminal State (Room released immediately)
    checked_out --> [*]: Terminal State (Room moved to CLEANING)
```

---

## 12. Phased Implementation Roadmap

### Phase 1: Architecture, Design System & Project Foundations
- **Deliverables**: Complete folder architecture, Prisma schema validation, database migration pipeline, Tailwind luxury color token configuration, root layout, and standard UI primitives (Button, Input, Modal, Badge).
- **Dependencies**: Next.js 14, Tailwind CSS, TypeScript, Prisma.
- **Acceptance Criteria**: App compiles cleanly (`npm run build`), database migrations execute without warnings, design tokens render consistently across breakpoints.

### Phase 2: Database Schema, Migrations, Seed Data & Authentication
- **Deliverables**: Relational database migration scripts for all 10 core tables, comprehensive seed script (`seed.mjs`) generating default roles (`ADMIN`, `STAFF`, `CUSTOMER`), sample room types, physical rooms, and master amenities. JWT authentication pipeline with HTTP-only cookie handlers and role-based Next.js middleware.
- **Dependencies**: Phase 1, PostgreSQL connection.
- **Acceptance Criteria**: Running `npm run db:seed` provisions demo data; login API generates encrypted JWT cookies; unauthenticated requests to `/admin` are cleanly redirected to `/login`.

### Phase 3: Customer Public Experience & Room Catalog
- **Deliverables**: Public Home Page (`/`), Hero Section with luxury visual presentation, Floating Search Bar with interactive date pickers, Available Rooms Page (`/rooms`) with dynamic filtering and URL parameter binding, Room Details Page (`/rooms/[slug]`) with image galleries and transparent pricing cards.
- **Dependencies**: Phase 2 (Room repository & availability queries).
- **Acceptance Criteria**: Searching dates `2026-11-01` to `2026-11-05` accurately filters out rooms with conflicting bookings; filter sliders react without page reloads.

### Phase 4: Booking Funnel, Concurrency Engine & Snapshot Pricing
- **Deliverables**: Multi-step checkout (`/booking/checkout`), server-side price calculator service (incorporating base rates, 10% service charge, and 15% VAT), atomic booking creation endpoint with pessimistic database row locking (`FOR UPDATE SKIP LOCKED`).
- **Dependencies**: Phase 3.
- **Acceptance Criteria**: Concurrent booking simulation on a single physical room successfully books 1 guest and returns a polite "room unavailable" error to the second without race conditions.

### Phase 5: Payment Gateway Integration & Webhook Reconciliation
- **Deliverables**: PayHere Sri Lanka checkout integration, server-side MD5/HMAC hash generation, secure IPN webhook listener (`/api/v1/payments/payhere-ipn`) with idempotency guards, and interactive booking confirmation page (`/booking/confirmation`) with downloadable PDF vouchers.
- **Dependencies**: Phase 4, PayHere Sandbox credentials.
- **Acceptance Criteria**: Simulated PayHere webhook updates payment to `COMPLETED` and booking to `CONFIRMED`; duplicate webhook calls return HTTP 200 without creating duplicate payments.

### Phase 6: Admin Operations Dashboard & Room Management
- **Deliverables**: Executive dashboard (`/admin`) displaying live calculated metrics (Occupancy %, Today's Arrivals, Departures, Revenue), Physical Room CRUD interface (`/admin/rooms`) with 1-click status toggles, Room Type manager (`/admin/room-types`) with photo uploads, and comprehensive Booking List (`/admin/bookings`).
- **Dependencies**: Phase 2 & 5.
- **Acceptance Criteria**: Admin can update a room status to `MAINTENANCE`; room is instantly excluded from customer search results.

### Phase 7: Front Desk Operations, Calendar Gantt & Reports
- **Deliverables**: Interactive availability Gantt calendar, 1-click Check-in and Check-out workflows with automated room status transitions (`OCCUPIED` $\rightarrow$ `CLEANING` $\rightarrow$ `AVAILABLE`), walk-in reservation modal, and financial export reports (ADR, RevPAR, Occupancy).
- **Dependencies**: Phase 6.
- **Acceptance Criteria**: Completing check-out changes the room status to `CLEANING` and removes the guest from active occupancy metrics.

### Phase 8: Quality Assurance, Security Audit, E2E Testing & Launch
- **Deliverables**: Comprehensive test suite covering invalid date inputs, capacity violations, concurrent bookings, and payment webhook failures; automated Lighthouse performance score of 90+; production deployment on Vercel / Docker with Supabase PostgreSQL.
- **Dependencies**: Phases 1–7.
- **Acceptance Criteria**: Zero high-severity vulnerabilities; all unit and integration tests pass; production build ready for deployment.

---

## 13. Testing Strategy & Quality Assurance

### 13.1 Automated & Manual Test Scenarios

```
+---------------------------------------------------------------------------------+
|                              TEST MATRIX & VERIFICATION                         |
+---------------------------------------------------------------------------------+
| 1. Date & Capacity Validation Tests                                             |
|    - Test check-out date equal to or earlier than check-in -> Expect 400 Bad Req|
|    - Test check-in date in the past -> Expect 400 Bad Request                   |
|    - Test 4 adults in a room with maxAdults=2 -> Expect 400 Bad Request         |
|                                                                                 |
| 2. Concurrency & Collision Tests                                                |
|    - Script 10 parallel requests booking the last available room               |
|    - Exactly 1 request succeeds (HTTP 201); 9 receive 409 Conflict              |
|                                                                                 |
| 3. Payment Webhook Security Tests                                               |
|    - Send PayHere IPN with falsified md5sig -> Expect 400 Invalid Signature     |
|    - Send legitimate IPN twice -> First succeeds; second is idempotent 200     |
|                                                                                 |
| 4. Role-Based Route Guard Tests                                                 |
|    - Access /admin without token -> Redirected to /login                        |
|    - Access /admin with CUSTOMER role token -> Returns 403 Forbidden            |
+---------------------------------------------------------------------------------+
```

---

## 14. Local Development, Environment Setup & Deployment

### 14.1 Environment Configuration Template (`.env`)
Create a `.env` file in the project root based on this template:

```env
# Application
NODE_ENV=development
PORT=3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# PostgreSQL Database (Local or Supabase)
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/hotelboss_db?schema=public"

# Authentication & JWT Secrets
JWT_SECRET="generate-a-secure-64-character-hex-secret-for-jwt"
JWT_EXPIRES_IN="7d"
REFRESH_TOKEN_SECRET="generate-another-secure-secret-for-refresh-tokens"

# Cloud Media Storage (Cloudinary or AWS S3)
STORAGE_PROVIDER="cloudinary"
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"

# Payment Gateway (PayHere Sri Lanka Sandbox)
PAYMENT_GATEWAY="payhere"
PAYHERE_MERCHANT_ID="your_merchant_id"
PAYHERE_MERCHANT_SECRET="your_merchant_secret"
PAYHERE_SANDBOX=true

# Transactional Email (Resend or SMTP)
SMTP_HOST="smtp.resend.com"
SMTP_PORT=587
SMTP_USER="resend"
SMTP_PASS="re_your_api_key"
EMAIL_FROM="reservations@hotelboss.lk"

# Hotel Localization Defaults
DEFAULT_CURRENCY="LKR"
DEFAULT_LOCALE="en"
HOTEL_TIMEZONE="Asia/Colombo"
```

### 14.2 Local Setup Commands

```bash
# 1. Install project dependencies
npm install

# 2. Generate Prisma Client
npm run db:generate

# 3. Apply relational database schema migrations
npm run db:migrate

# 4. Seed database with default roles, admin accounts, and room catalog
npm run db:seed

# 5. Start Next.js local development server
npm run dev
```

---

## 15. Repository Gap Analysis & Implementation Status

### 15.1 Current Workspace Assets
- **Runtime Environment**: Next.js 14.2 (App Router), React 18, Tailwind CSS, TypeScript, Prisma ORM 5.22.
- **Database Schema**: Comprehensive Prisma schema configured in `prisma/schema.prisma` covering `roles`, `users`, `room_types`, `rooms`, `room_images`, `amenities`, `room_amenities`, `bookings`, `payments`, `reviews`, `notifications`.
- **Architectural Separation**: Clean Architecture structure in place (`src/repositories/postgres/`, `src/services/`, `src/validations/`, `src/components/home/`).
- **Public Experience**: Luxury home page implemented in `src/app/(public)/page.tsx` with dedicated component sections (`hero-section.tsx`, `room-search-form.tsx`, `featured-rooms-section.tsx`, `hotel-facilities-section.tsx`, `about-hotel-section.tsx`, `hotel-gallery-section.tsx`, `hotel-footer.tsx`).
- **Admin Dashboard**: Operational admin page scaffolded in `src/app/(admin)/admin/page.tsx` and `src/app/(admin)/admin/rooms/page.tsx`.

### 15.2 Functional Gaps Identified for Implementation

| System Component | Current State in Repository | Implementation Gap to Complete |
| :--- | :--- | :--- |
| **Database Migrations** | `schema.prisma` exists; seed script ready | Execute initial migration and verify database tables in active PostgreSQL instance. |
| **Room Availability Search** | Search form UI exists; basic service scaffolded | Connect `availability.service.ts` to `room.repository.ts` with SQL non-overlap date logic. |
| **Checkout Flow** | `checkout/page.tsx` UI exists | Implement atomic transactional booking endpoint with pessimistic row locking. |
| **Payment Gateway** | PayHere schema fields and config exist | Complete server-to-server IPN listener and MD5 signature verification handler. |
| **Front Desk Ops** | Admin UI layout scaffolded | Build interactive Gantt availability calendar and check-in/out timestamp workflows. |

---

*This document serves as the authoritative specification for HotelBoss. Any updates to business rules, database entities, or API contracts must be documented in this specification.*
