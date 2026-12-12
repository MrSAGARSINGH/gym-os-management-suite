
<div align="center">

# GYM OS

### Intelligent Gym Management Suite

**Manage. Automate. Grow.**

A modern gym management platform designed to simplify membership operations, financial management, staff payroll, and intelligent business automation.

<br />

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![SCSS](https://img.shields.io/badge/SCSS-CC6699?style=for-the-badge&logo=sass&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Deployment-000000?style=for-the-badge&logo=vercel&logoColor=white)

<br />

![Version](https://img.shields.io/badge/Version-1.0.0-007AFF)
![Status](https://img.shields.io/badge/Status-Demo%20Release-blue)
![Architecture](https://img.shields.io/badge/Architecture-Modular-orange)
![Responsive](https://img.shields.io/badge/UI-Responsive-success)
![License](https://img.shields.io/badge/License-Proprietary-lightgrey)

<br />

[Overview](#overview) •
[Features](#core-features) •
[Architecture](#system-architecture) •
[Installation](#getting-started) •
[Roadmap](#development-roadmap)

</div>

---

## Overview

**GYM OS** is a comprehensive gym management suite built to transform traditional gym operations into a centralized digital workspace.

The platform brings membership management, payment collection,
renewal tracking, staff operations, financial reporting, and smart
reminders together in a unified interface.

GYM OS focuses on usability, modular architecture, responsive
design, and consistent financial calculations.

The current version is a functional frontend demonstration
powered by a shared client-side data store.

### Product Vision

- Simplify daily gym operations.
- Reduce manual administrative work.
- Improve membership renewal management.
- Maintain transparent financial records.
- Centralize staff and payroll operations.
- Provide actionable business insights.
- Deliver a premium user experience.

---

## Core Features

### 01. Dashboard & Business Analytics

- Centralized business overview.
- Total and active member statistics.
- Expired membership tracking.
- Upcoming renewal insights.
- Monthly revenue and expenditure.
- Outstanding membership fees.
- Cash surplus calculations.
- Revenue trend visualization.
- Recent payment transactions.
- Quick operational actions.

### 02. Member Management

- New member registration.
- Automatic member ID generation.
- Member profile management.
- Personal information validation.
- Duplicate mobile number prevention.
- Membership assignment.
- Automatic expiry calculation.
- Membership and payment history.
- Search and status filtering.
- Member archive and restoration.
- Responsive member directory.

### 03. Membership Management

- Custom membership plan creation.
- Flexible membership duration.
- Membership pricing configuration.
- Plan activation and deactivation.
- Plan-level member statistics.
- Historical membership fee preservation.
- Monthly, quarterly, half-yearly, and annual plans.

### 04. Renewal Management

- Automatic membership expiry detection.
- Upcoming renewal identification.
- Expired membership management.
- Advance membership renewals.
- Preservation of remaining membership days.
- Duplicate scheduled renewal prevention.
- Partial renewal payment recording.
- Automatic dashboard synchronization.

### 05. Payment Management

- Membership-based fee collection.
- Full and partial payment recording.
- Outstanding balance calculation.
- Cash, UPI, and card payment records.
- Transaction reference management.
- Duplicate payment reference validation.
- Daily and monthly collection statistics.
- Payment transaction history.
- Search and payment method filters.
- Overpayment prevention.

### 06. Invoices & Receipts

- Automatically derived membership invoices.
- Downloadable PDF payment receipts.
- Downloadable PDF membership statements.
- Paid, partial, and unpaid statuses.
- Membership billing breakdown.
- Payment completion tracking.
- Outstanding balance visibility.
- Professional PDF document design.

### 07. Expense Management

- Operating expense recording.
- Monthly expense tracking.
- Category-based expenditure.
- Expense search and filtering.
- Manual expense editing and deletion.
- Rent and electricity tracking.
- Equipment and maintenance expenses.
- Automatic payroll expense integration.
- Cash flow analysis.

### 08. Trainers & Staff Management

- Staff registration.
- Trainer profile management.
- Role-based staff classification.
- Monthly salary configuration.
- Staff activation and deactivation.
- Staff directory search.
- Monthly salary budget calculation.
- Historical payroll preservation.

### 09. Salary & Payroll Management

- Monthly payroll generation.
- Staff salary tracking.
- Pending and paid salary records.
- Duplicate payroll prevention.
- Salary payment confirmation.
- Automatic linked expense generation.
- Historical payroll records.
- Salary expenditure reporting.

### 10. Smart Automation

- Automatic renewal reminder detection.
- Expired membership reminders.
- Outstanding payment reminders.
- Optional birthday reminders.
- Personalized message templates.
- WhatsApp click-to-chat integration.
- Clipboard message copying.
- Reminder status management.
- Handled reminder history.
- Configurable reminder preferences.

### 11. Reports & Financial Analytics

- Monthly financial reports.
- Six-month revenue and expense trends.
- Payment method distribution.
- Expense category breakdown.
- Member registration statistics.
- Salary expenditure analytics.
- Cash surplus reporting.
- CSV report exports.

### 12. Workspace Settings

- Gym information configuration.
- Contact details management.
- Business identity settings.
- Automation preferences.
- Indian currency configuration.
- IST timezone support.
- JSON workspace backup export.
- Confirmation-based demo data reset.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 15 | Application framework and App Router |
| React 19 | Component-based user interface |
| JavaScript ES6+ | Application and business logic |
| SCSS / Sass | Modular styling and design system |
| Zustand | Shared application state management |
| LocalStorage | Client-side demo data persistence |
| Lucide React | Interface icon system |
| Recharts | Business data visualization |
| jsPDF | PDF invoices and payment receipts |
| Git | Version control |
| GitHub | Source code management |
| Vercel | Target deployment platform |

---

## Design System

GYM OS features a premium Apple-inspired visual language
focused on clarity, simplicity, and operational efficiency.

### Silver White Theme

| Design Token | Value |
|---|---|
| Primary Blue | `#007AFF` |
| Background | `#F5F5F7` |
| Surface | `#FFFFFF` |
| Primary Text | `#1D1D1F` |
| Success | `#34C759` |
| Warning | `#FF9500` |
| Danger | `#FF3B30` |
| Accent Purple | `#AF52DE` |

### Interface Principles

- Apple-inspired Liquid Glass aesthetics.
- Minimal and professional layouts.
- Consistent design tokens.
- Responsive content containers.
- Adaptive navigation.
- Desktop sidebar navigation.
- Mobile bottom navigation.
- Accessible native dialogs.
- Semantic financial status indicators.
- Reduced-motion support.
- Modular SCSS architecture.

---

## System Architecture

```mermaid
flowchart TD
    A[Gym Owner] --> B[Next.js Application]

    B --> C[Dashboard Layout]
    C --> D[Business Modules]

    D --> E[Members and Memberships]
    D --> F[Payments and Invoices]
    D --> G[Expenses and Payroll]
    D --> H[Automation and Reports]

    E --> I[Business Service Layer]
    F --> I
    G --> I
    H --> I

    I --> J[Zustand Store]
    J --> K[LocalStorage]

    K --> J
    J --> D
```

### Architecture Principles

- Modular feature-based organization.
- Separation of presentation and business logic.
- Centralized application state.
- Derived financial metrics.
- Shared validation utilities.
- Reusable interface components.
- Historical transaction preservation.
- Consistent cross-module synchronization.

---

## Project Structure

```text
gym-os-management-suite/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── layout.jsx
│   │   ├── page.jsx
│   │   ├── globals.scss
│   │   │
│   │   └── (dashboard)/
│   │       ├── layout.jsx
│   │       ├── dashboard/
│   │       ├── members/
│   │       ├── memberships/
│   │       ├── renewals/
│   │       ├── payments/
│   │       ├── invoices/
│   │       ├── expenses/
│   │       ├── trainers/
│   │       ├── salaries/
│   │       ├── automation/
│   │       ├── reports/
│   │       └── settings/
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Sidebar.scss
│   │   │   ├── Header.jsx
│   │   │   ├── Header.scss
│   │   │   ├── MobileNavigation.jsx
│   │   │   └── DashboardLayout.scss
│   │   │
│   │   ├── dashboard/
│   │   ├── members/
│   │   ├── memberships/
│   │   ├── renewals/
│   │   ├── payments/
│   │   ├── invoices/
│   │   ├── expenses/
│   │   ├── trainers/
│   │   ├── salaries/
│   │   ├── automation/
│   │   ├── reports/
│   │   ├── settings/
│   │   │
│   │   └── operations/
│   │       ├── OperationsUI.jsx
│   │       └── Operations.scss
│   │
│   ├── config/
│   │   └── navigation.js
│   │
│   ├── data/
│   │   └── demoData.js
│   │
│   ├── lib/
│   │   ├── gym.js
│   │   ├── members.js
│   │   ├── memberships.js
│   │   ├── payments.js
│   │   ├── invoicePdf.js
│   │   ├── operations.js
│   │   └── automation.js
│   │
│   └── store/
│       └── useGymStore.js
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## Application Routes

| Route | Module |
|---|---|
| `/` | Application entry point |
| `/dashboard` | Business dashboard |
| `/members` | Member management |
| `/memberships` | Membership plans |
| `/renewals` | Renewal center |
| `/payments` | Payment collection |
| `/invoices` | Membership invoices |
| `/expenses` | Operating expenses |
| `/trainers` | Trainers and staff |
| `/salaries` | Payroll management |
| `/automation` | Smart reminders |
| `/reports` | Business reports |
| `/settings` | Workspace settings |

---

## Business Workflows

### Member Registration

```mermaid
flowchart LR
    A[Register Member] --> B[Select Plan]
    B --> C[Calculate Expiry]
    C --> D[Record Initial Payment]
    D --> E[Save Membership]
    E --> F[Update Dashboard]
```

### Membership Renewal

```mermaid
flowchart LR
    A[Detect Expiry] --> B[Select Member]
    B --> C[Select Renewal Plan]
    C --> D[Calculate New Period]
    D --> E[Record Payment]
    E --> F[Save Renewal]
```

### Staff Payroll

```mermaid
flowchart LR
    A[Register Staff] --> B[Configure Salary]
    B --> C[Generate Payroll]
    C --> D[Record Salary Payment]
    D --> E[Create Expense]
    E --> F[Update Financial Reports]
```

### Smart Reminders

```mermaid
flowchart TD
    A[Membership and Payment Data] --> B[Reminder Engine]

    B --> C[Renewal Alerts]
    B --> D[Expired Membership Alerts]
    B --> E[Pending Fee Alerts]
    B --> F[Birthday Wishes]

    C --> G[Personalized Messages]
    D --> G
    E --> G
    F --> G

    G --> H[Owner Review]
    H --> I[Manual WhatsApp Send]
    H --> J[Mark Reminder Handled]
```

---

## Data Architecture

GYM OS maintains a centralized application data model
through a shared Zustand store.

### Core Data Collections

| Collection | Responsibility |
|---|---|
| Members | Member identity and personal information |
| Plans | Membership pricing and duration |
| Memberships | Membership periods and historical fees |
| Payments | Recorded membership transactions |
| Expenses | Operating expenditure |
| Trainers | Staff profiles and salary configuration |
| Salaries | Monthly payroll records |
| Notifications | Reminder history |
| Workspace Settings | Business configuration |

### Data Persistence

The current demo version uses browser LocalStorage.

```text
gym-os-demo-v1
```

Application state is restored on subsequent visits
within the same browser and origin.

No external database is required for the current demo.

---

## Financial Business Rules

### Outstanding Membership Fees

```text
Outstanding Fees = Membership Fee - Recorded Payments
```

Outstanding balances are calculated separately for each
membership and cannot fall below zero.

### Monthly Collection

```text
Monthly Collection = Sum of Payments Received During Month
```

### Monthly Expenses

```text
Monthly Expenses = Manual Expenses + Paid Salary Expenses
```

Salary expenses are automatically included in the
expense ledger when salary payments are recorded.

### Cash Surplus

```text
Cash Surplus = Monthly Collection - Monthly Expenses
```

Cash surplus represents recorded cash flow and should
not be interpreted as formal accounting profit.

### Currency Handling

All financial amounts are stored as integer paise.

```text
INR 1 = 100 Paise

INR 1,500 = 150,000 Paise
```

This approach reduces floating-point inconsistencies
during financial calculations.

### Membership Date Handling

Membership expiry is calculated using calendar months.

The expiry date is exclusive and represents the first
date on which the membership is no longer active.

Advance renewals begin after the existing membership
period, preserving the member's remaining days.

---

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js 20 or another supported compatible release.
- npm.
- Git.
- Visual Studio Code or another code editor.

### 1. Clone the Repository

```bash
git clone https://github.com/MrSAGARSINGH/gym-os-management-suite.git
```

### 2. Navigate to Project Directory

```bash
cd gym-os-management-suite
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

### 5. Open the Application

```text
http://localhost:3000
```

The application automatically redirects to the dashboard.

Sample workspace data is initialized on the first visit.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Run the production build |
| `npm audit` | Check dependency vulnerabilities |
| `npm ls --depth=0` | Inspect installed direct dependencies |

---

## Production Build

Generate the application build:

```bash
npm run build
```

Start the production server locally:

```bash
npm start
```

---

## Deployment

GYM OS is designed for deployment on Vercel.

### Deployment Configuration

| Setting | Value |
|---|---|
| Framework Preset | Next.js |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | Framework default |
| Root Directory | Repository root |

### Deployment Steps

1. Push the project to GitHub.
2. Sign in to Vercel.
3. Import the GitHub repository.
4. Select the Next.js framework preset.
5. Configure a supported Node.js runtime.
6. Deploy the application.
7. Verify all application routes and workflows.

No backend environment variables are required for the
current LocalStorage-based demo.

### Deployment Target

[Vercel](https://vercel.com)

---

## Performance Considerations

- Next.js App Router architecture.
- Feature-based component organization.
- Shared state instead of duplicated data.
- Derived financial calculations.
- Paginated member and payment records.
- Responsive CSS container queries.
- Dynamic PDF library loading.
- Reusable styling utilities.
- Reduced-motion compatibility.

---

## Security & Validation

The current implementation includes:

- Required field validation.
- Indian mobile number validation.
- Email format validation.
- Duplicate member detection.
- Payment amount validation.
- Overpayment prevention.
- Duplicate payment reference checks.
- Duplicate payroll prevention.
- Protected payroll expense records.
- Confirmation-based demo reset.
- CSV formula injection mitigation.
- Safe WhatsApp URL construction.

### Important Security Notice

The current release is a frontend demonstration and
is not intended for storing real customer information
or sensitive commercial financial records.

Production deployment requires:

- Server-side authentication.
- Authorization and role-based permissions.
- Server-side input validation.
- Secure database integration.
- Multi-tenant data isolation.
- Transactional financial operations.
- Audit logging.
- Automated backups.
- Secure API communication.
- Production monitoring.

---

## Current Implementation Status

| Module | Implementation |
|---|---|
| Dashboard | Implemented |
| Member Management | Implemented |
| Membership Plans | Implemented |
| Renewal Management | Implemented |
| Payment Management | Implemented |
| PDF Invoices and Receipts | Implemented |
| Expense Management | Implemented |
| Trainers and Staff | Implemented |
| Salary Management | Implemented |
| Smart Automation | Implemented |
| Reports and Analytics | Implemented |
| Workspace Settings | Implemented |
| End-to-End Verification | Pending |
| Production Backend | Planned |
| Authentication | Planned |
| Commercial Release | Planned |

Implementation status refers to source code availability,
not independently verified production readiness.

---

## Current Limitations

- Data is stored locally in the browser.
- Multi-user synchronization is not available.
- Payments are manually recorded.
- Actual payment gateway processing is not integrated.
- WhatsApp messages require manual sending.
- Reminder generation is rule-based.
- Background scheduling is not implemented.
- PDF invoices are internal membership statements.
- GST-compliant tax invoicing is not implemented.
- Backup export is available, but restore is not implemented.
- Full monthly payroll is supported without proration.
- Production authentication and authorization are pending.

---

## Development Roadmap

### Phase 01 — Core Management Suite

- [x] Global design system
- [x] Responsive dashboard layout
- [x] Member management
- [x] Membership plan management
- [x] Renewal management
- [x] Payment management
- [x] PDF invoices and receipts
- [x] Expense management
- [x] Staff management
- [x] Salary management
- [x] Smart reminder engine
- [x] Business reports
- [x] Workspace settings
- [ ] End-to-end testing
- [ ] Final production build verification
- [ ] Demo deployment verification

### Phase 02 — Production Backend

- [ ] Node.js and Express API
- [ ] MongoDB database integration
- [ ] Secure authentication
- [ ] Role-based access control
- [ ] Server-side validation
- [ ] Financial transaction integrity
- [ ] API rate limiting
- [ ] Audit logging
- [ ] Cloud backups
- [ ] Database recovery

### Phase 03 — Advanced Automation

- [ ] WhatsApp Business API integration
- [ ] Scheduled renewal notifications
- [ ] Payment reminder automation
- [ ] Email notifications
- [ ] Notification delivery tracking
- [ ] Automated monthly reports
- [ ] Advanced business insights

### Phase 04 — Commercial SaaS

- [ ] Multi-gym workspace support
- [ ] Subscription billing
- [ ] Owner and staff permissions
- [ ] Payment gateway integration
- [ ] Member self-service portal
- [ ] Advanced analytics
- [ ] Mobile application
- [ ] Cloud monitoring
- [ ] Scalable production infrastructure

---

## Testing Strategy

The recommended verification workflow includes:

- Membership registration validation.
- Month-end expiry calculations.
- Advance renewal scenarios.
- Duplicate payment prevention.
- Partial payment reconciliation.
- Payroll duplicate prevention.
- Salary expense synchronization.
- Financial report consistency.
- PDF download verification.
- CSV export verification.
- LocalStorage persistence.
- Mobile and desktop responsiveness.
- Production build verification.

Future automated testing will include:

- Vitest for business logic testing.
- Playwright for end-to-end testing.
- API integration testing.
- Financial consistency testing.

---

## Author

<div align="center">

### Sagar Singh Khangarot

**Full Stack Developer**

Building modern web applications, scalable software
architectures, and business management solutions.

[![GitHub](https://img.shields.io/badge/GitHub-MrSAGARSINGH-181717?style=for-the-badge&logo=github)](https://github.com/MrSAGARSINGH)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Sagar%20Singh-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/sagarsinghkhangarot/)

</div>

---

## Repository

```text
https://github.com/MrSAGARSINGH/gym-os-management-suite
```

---

## License

Copyright © 2026 Sagar Singh Khangarot.

All rights reserved.

This project is proprietary software unless otherwise
specified in a separate written license agreement.

Unauthorized commercial distribution, reproduction,
or redistribution is not permitted.

---

<div align="center">

# GYM OS

### Manage. Automate. Grow.

**Intelligent software for modern fitness businesses.**

Designed and Developed by **Sagar Singh Khangarot**

Made with Next.js, React, and JavaScript.

</div>

