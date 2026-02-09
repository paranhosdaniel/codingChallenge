# codingChallenge

> This repository contains my solution for the QA UI Automation Challenge.
> Please follow the setup steps below to run the application and tests locally.

QA UI Automation Challenge
1. Challenge Context (Provided)

This project is based on the QA UI Automation Challenge provided by BairesDev.

The objective is to validate a simple task management application across three layers:

UI (Frontend)

API (Backend)

Database (SQLite)

End-to-end tests must ensure that data displayed in the UI is consistent with the API responses and the database state.

2. Original Setup Requirements
Database
sqlite3 db/seed.db < db/init.sql

API
cd api
npm install
node server.js


API runs at: http://localhost:3000

Swagger UI: http://localhost:3000/swagger

UI

Open ui/index.html in a browser

The UI communicates directly with the API

3. Solution Overview

This repository implements a complete QA Automation solution validating the application across UI, API, and Database layers, following best practices for automation framework design, maintainability, and reliability.

The solution uses Playwright with TypeScript, structured using the Page Object Model (POM) and a clear separation of concerns.

4. Tech Stack

Automation Framework: Playwright

Language: TypeScript (ES Modules)

Backend: Node.js + Express

Database: SQLite

DB Assertions: better-sqlite3

Reporting: Playwright HTML Report

5. Project Structure
qa-ui-challenge/
│
├─ api/                    # Backend API
├─ db/                     # SQLite DB and seed script
├─ ui/                     # Frontend HTML/CSS/JS
│
├─ automation/
│  ├─ pages/               # Page Object Models (POM)
│  ├─ tests/
│  │  ├─ api/              # API-only tests
│  │  ├─ ui/               # UI-only tests
│  │  └─ integration/      # UI ↔ API ↔ DB tests
│  ├─ db/                  # DB client for test assertions
│  └─ playwright.config.ts
│
└─ README.md

6. Running the Automation Tests

From the automation folder:

npm install
npx playwright test


To open the HTML execution report:

npx playwright show-report

7. Test Coverage
UI Flows

Login

Dashboard task listing

Create task

Edit task

Delete task

API Tests

Smoke test for GET /tasks/:userId

Task creation and deletion

Validation of database constraints (invalid status)

8. 3-Layer Validations
UI ↔ API

Dashboard table content is validated against GET /tasks/:userId

API ↔ DB

Tasks created and deleted via API are verified directly in SQLite

UI → API → DB

End-to-end validation for:

Create task

Edit task

Delete task

Each flow validates:

UI behavior

API response

Database persistence

9. Negative & Robustness Scenarios

Invalid task status rejected by DB constraint

API error handling (500 responses validated)

UI synchronization handled using explicit waits and polling

Deterministic test data creation and cleanup to avoid flaky tests

10. Design Decisions & Observations

Page Object Model (POM) used to improve readability and maintainability

ES Modules (ESM) adopted to align with Playwright internals

UI does not auto-redirect after create/edit actions; tests explicitly navigate back and validate state

Direct database access is used only for validation, never for test setup

11. Reporting

Playwright HTML report included

Sample full execution run demonstrates all tests passing

12. Evaluation Alignment

This solution addresses all evaluation criteria:
- Coverage of UI flows
- UI ↔ API ↔ DB validations
- Clean and maintainable framework design
- Negative and robustness scenarios
- Clear documentation and reasoning

Author
Daniel Paranhos
QA Engineer / QA Lead

