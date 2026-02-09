# QA UI Automation Challenge

## Complete Overview, Setup and Solution Description

This repository contains my solution for the QA UI Automation Challenge provided by BairesDev.

The objective of this challenge is to validate a simple task management application across three layers:

- UI (Frontend)
- API (Backend)
- Database (SQLite)

All automated tests ensure that the data displayed in the UI is consistent with the API responses and the database state.

---

## Repository Information

GitHub Repository:  
https://github.com/paranhosdaniel/codingChallenge.git

Note:  
I initially attempted to submit the solution via email attachment, but the files were blocked for security reasons.  
To avoid any issues, the complete solution is now available in this public Git repository.

---

## Original Challenge Setup (Provided)

### Database

Create and seed the SQLite database:

```bash
sqlite3 db/seed.db < db/init.sql
```

### API

```bash
cd api
npm install
node server.js
```

- API runs at: http://localhost:3000  
- Swagger UI: http://localhost:3000/swagger  

### UI

- Open `ui/index.html` in any browser
- The UI communicates directly with the API

---

## Solution Overview

This solution implements a complete QA Automation framework validating the application across UI, API, and Database layers.

The framework was designed with a focus on maintainability, clarity, and reliability, using Playwright with TypeScript and the Page Object Model (POM).

The solution includes:
- UI-only tests
- API-only tests
- Full integration tests validating UI, API, and DB together

---

## Technology Stack

- Automation Framework: Playwright
- Language: TypeScript (ES Modules)
- Backend: Node.js with Express
- Database: SQLite
- Database Assertions: better-sqlite3
- Reporting: Playwright HTML Report

---

## Project Structure

```text
qa-ui-challenge/
│
├─ api/                 Backend API
├─ db/                  SQLite database and seed scripts
├─ ui/                  Frontend HTML, CSS, and JS
│
├─ automation/
│   ├─ pages/           Page Object Models (POM)
│   ├─ tests/
│   │   ├─ api/         API-only tests
│   │   ├─ ui/          UI-only tests
│   │   └─ integration  UI ↔ API ↔ DB tests
│   ├─ db/              Database client for test assertions
│   └─ playwright.config.ts
│
└─ README.md
```

---

## Running the Automation Tests

From the `automation` folder:

```bash
npm install
npx playwright test
```

To open the HTML execution report:

```bash
npx playwright show-report
```

---

## Test Coverage

### UI Flows

- Login
- Dashboard task listing
- Create task
- Edit task
- Delete task

### API Tests

- Smoke test for GET /tasks/:userId
- Task creation and deletion
- Validation of database constraints (invalid status)

---

## Three-Layer Validations

### UI ↔ API

- Dashboard table content is validated against GET /tasks/:userId

### API ↔ DB

- Tasks created and deleted via the API are verified directly in SQLite

### UI → API → DB

End-to-end validation for:
- Create task
- Edit task
- Delete task

Each flow validates:
- UI behavior
- API response
- Database persistence

---

## Negative and Robustness Scenarios

- Invalid task status rejected by database constraint
- API error handling validated (500 responses)
- UI synchronization handled using explicit waits and polling
- Deterministic test data creation and cleanup to avoid flaky tests

---

## Design Decisions and Observations

- Page Object Model (POM) used to improve readability and maintainability
- ES Modules adopted to align with Playwright internals
- UI does not auto-redirect after create or edit actions; tests explicitly navigate back and validate state
- Direct database access is used only for validation, never for test setup

---

## Reporting

- Playwright HTML report included
- Sample full execution run demonstrates all tests passing

---

## Evaluation Alignment

This solution addresses all evaluation criteria:

- Coverage of UI flows
- UI ↔ API ↔ DB validations
- Clean and maintainable framework design
- Negative and robustness scenarios
- Clear documentation and reasoning

---

## Author

Daniel Paranhos  
QA Engineer / QA Lead  
GitHub: https://github.com/paranhosdaniel
