# SauceDemo QA Automation Framework (Playwright + TypeScript)

[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![GitHub Actions](https://img.shields.io/github/actions/workflow/status/YOUR_USERNAME/saucedemo-playwright-ts/playwright.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI%20Tests)](https://github.com/YOUR_USERNAME/saucedemo-playwright-ts/actions)

An end-to-end UI test automation framework built with **Playwright** and **TypeScript** for [SauceDemo](https://www.saucedemo.com), an e-commerce demo application. The suite automates critical user journeys—authentication, catalog browsing and sorting, shopping cart persistence, checkout validation, order total calculation, and full purchase completion—using the **Page Object Model (POM)**, custom Playwright fixtures, cross-browser execution, automatic failure diagnostics, and GitHub Actions CI.

---

## Tech Stack

- **Test Runner & Automation:** [Playwright Test](https://playwright.dev/)
- **Language:** TypeScript (strict mode)
- **Design Pattern:** Page Object Model (POM) + Custom Fixtures
- **Configuration:** `dotenv` environment management
- **Reporting & Diagnostics:** Playwright HTML Report, List Reporter, automatic full-page failure screenshots, retained videos, and traces on retry
- **CI/CD:** GitHub Actions (Chromium, Firefox, WebKit)

---

## Folder Structure

```text
saucedemo-playwright-ts/
├── .github/
│   └── workflows/
│       └── playwright.yml      # CI pipeline (typecheck, cross-browser tests, artifact upload)
├── docs/                       # README screenshots (HTML report & failure capture)
├── fixtures/
│   └── test.fixture.ts         # Custom fixtures (Page Objects, authenticated state, failure screenshot hook)
├── pages/
│   ├── HeaderComponent.ts      # Shared header & navigation drawer component
│   ├── LoginPage.ts            # Login page actions and locators
│   ├── InventoryPage.ts        # Product catalog, sorting, and cart actions
│   ├── ProductDetailPage.ts    # Individual product view
│   ├── CartPage.ts             # Cart review and item removal
│   └── CheckoutPage.ts         # Checkout information, overview totals, and confirmation
├── test-data/
│   ├── users.ts                # Public SauceDemo test accounts and expected auth errors
│   ├── products.ts             # Catalog data and data-driven sort scenarios
│   └── checkout.ts             # Customer data, validation cases, and tax constants
├── tests/
│   ├── auth.spec.ts            # Login, negative auth, validation, and logout tests
│   ├── inventory.spec.ts       # Catalog load, data-driven sorting, and product detail tests
│   ├── cart.spec.ts            # Add/remove items, badge counts, and cart persistence
│   ├── checkout.spec.ts        # Happy path, form validation, totals math, and cancel flow
│   ├── e2e-purchase.spec.ts    # Full end-to-end shopper journey
│   └── failure-demo.spec.ts    # Intentional @demo-failure test for reporting showcase
├── utils/
│   └── helpers.ts              # Currency parsing, rounding, and screenshot naming helpers
├── .env.example                # Environment variable template
├── .gitignore
├── package.json
├── playwright.config.ts
├── tsconfig.json
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher (v20 LTS recommended)
- **npm** v9 or higher

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/saucedemo-playwright-ts.git
cd saucedemo-playwright-ts

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install

# 4. Set up local environment variables
cp .env.example .env
```

### Running Tests

```bash
# Run full suite across Chromium, Firefox, and WebKit (excludes @demo-failure)
npm test

# Run fast @smoke tests only
npm run test:smoke

# Run @regression suite
npm run test:regression

# Run tests with visible browser windows
npm run test:headed

# Open interactive Playwright UI Mode
npm run test:ui

# Run the intentional failure test to inspect screenshot-on-failure in the HTML report
npm run test:failure-demo

# Open the generated HTML report
npm run report

# Run TypeScript type check
npm run typecheck
```

---

## Test Coverage

The core suite contains **25 independent test cases** running across **3 browser engines** (75 total executions in a full run), plus **1 intentionally failing demo test** (`@demo-failure`) excluded from default runs and CI.

| Feature | Scenarios Covered | Count |
| :--- | :--- | :---: |
| **Authentication** | Valid login, invalid password, locked-out user, empty username, empty password, logout & protected route check | 6 |
| **Inventory** | Catalog load verification, data-driven sorting (A-Z, Z-A, Price Low-High, Price High-Low), product detail view, add/remove from detail page | 7 |
| **Shopping Cart** | Add single item, add multiple items & badge count, remove from inventory, remove from cart, cart persistence across navigation | 5 |
| **Checkout** | Happy path order completion, data-driven required-field validation (first name, last name, postal code), subtotal/tax/total math verification, cancel checkout preserves cart | 6 |
| **End-to-End** | Complete shopper journey: login → sort → detail view → multi-item cart → checkout totals → order confirmation → logout | 1 |
| **Total Core Suite** | **All positive, negative, and E2E flows** | **25** |
| **Failure Showcase** | Intentional assertion mismatch (`@demo-failure`) to demonstrate report diagnostics | 1 |

---

## Reports & Failure Screenshots

When a test fails, the framework automatically captures:
1. A Playwright failure screenshot (`screenshot: 'only-on-failure'`)
2. A timestamped **full-page screenshot** attached directly to the HTML report via a custom auto-fixture (`testInfo.attach`)
3. Video recording (`video: 'retain-on-failure'`) and a trace bundle on retry (`trace: 'on-first-retry'`)

### Playwright HTML Report

![Playwright HTML Report](docs/html-report.png)

### Automatic Screenshot on Failure (`@demo-failure`)

![Failure Screenshot in HTML Report](docs/failure-screenshot.png)

> To reproduce the failure screenshot locally, run `npm run test:failure-demo` followed by `npm run report`.

---

## Key Highlights

- **Page Object Model + Component Composition:** Every page has a dedicated Page Object, and the shared navigation bar/sidebar lives in a reusable `HeaderComponent` to avoid duplication.
- **Resilient Locators & Auto-Waiting:** Uses `getByRole` and `getByTestId` (mapped to SauceDemo's `data-test` attribute via `testIdAttribute: 'data-test'`) with web-first assertions—zero brittle XPath selectors and zero `waitForTimeout` calls.
- **Custom Playwright Fixtures:** Injects Page Objects, provides an `authenticatedInventoryPage` fixture for fast isolated setups, and runs an automatic `attachFailureScreenshot` fixture on every test.
- **Data-Driven Testing:** Sorting and checkout form validation specs iterate over typed datasets in `test-data/` to maximize coverage with minimal boilerplate.
- **Tag-Based Execution:** Tests use Playwright tags (`@smoke`, `@regression`, `@e2e`, `@demo-failure`) for targeted runs locally and in CI.
- **Cross-Browser & CI Ready:** Runs in parallel across Chromium, Firefox, and WebKit via GitHub Actions, uploading HTML reports and failure artifacts even on failed builds.

---

## What I Learned

- **Designing resilient locators pays off immediately:** Configuring `testIdAttribute: 'data-test'` and scoping button locators to specific product cards eliminated fragile CSS/XPath selectors and made tests readable.
- **Fixtures are cleaner than repetitive `beforeEach`/`afterEach` hooks:** Moving authenticated setup and automatic full-page failure screenshot capture into `fixtures/test.fixture.ts` kept every spec file focused purely on user behavior and assertions.
- **Test independence matters when running in parallel:** Designing each test to manage its own state allowed `fullyParallel: true` across three browser engines without flaky order dependencies.
- **Readable reports help debugging:** Pairing `test.step()` with traces and full-page screenshots makes it immediately obvious *where* and *why* a failure occurred without re-running locally.

---

## Author

- **Name:** [Your Name]
- **LinkedIn:** [linkedin.com/in/your-profile](https://www.linkedin.com/in/your-profile)
- **Portfolio / GitHub:** [github.com/YOUR_USERNAME](https://github.com/YOUR_USERNAME)
