# WT2 · Assignment 2 — Event Ticketing (Variant 5)

**Student full name:** Amina Tazhibayeva · **Student group:** SE-2522

Express 5 application with server-rendered EJS pages and the MVC pattern. Main resource: **events**, stored in `data/events.json`. The A1 calculator (`lib/calculator.js`, unchanged) is one more feature.

## How to run

```bash
npm install
npm test        # calculator and application tests
npm start       # http://localhost:3000 (PORT changes the port)
npm run dev     # restarts when a file changes
```

## Dependencies

`express` and `ejs` at runtime. `supertest` is only a development dependency for tests.

## Resource fields

| Field | Type | Rules |
| --- | --- | --- |
| id | UUID | set by the server |
| title | string | required, 2–200 |
| category | enum | concert, sport, theatre, conference, festival |
| venue | string | required, 2–100 |
| date | date | required, YYYY-MM-DD |
| basePrice | number | required, 0–1 000 000 |
| capacity | integer | required, 1–100 000 |
| ticketsSold | integer | required, 0–100 000, not more than capacity |
| description | string | up to 1000 |
| createdAt, updatedAt | ISO time | set by the server |

## Pages

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| GET | `/` | 200 | — |
| GET | `/events` | 200, `?q=&category=&sort=&order=&page=&limit=` | 400 |
| GET | `/events/new` | 200 | — |
| POST | `/events` | 303 | 400, 409 |
| GET | `/events/:id` | 200 | 404 |
| GET | `/events/:id/edit` | 200 | 404 |
| POST | `/events/:id` | 303 | 400, 404, 409 |
| POST | `/events/:id/delete` | 303 | 404 |
| GET | `/calculator` | 200 | 400 |
| GET | `/about` | 200 | — |

`sort` is `date`, `title` or `basePrice`; `order` is `asc` or `desc`. `limit` is 1–50 (default 6).

## JSON endpoints

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| GET | `/api/events` | 200 array, `?q=&category=&sort=&order=` | 400 |
| GET | `/api/events/:id` | 200 object | 404 |
| GET | `/api/calculate` | 200, `?basePrice=&quantity=&buyerType=&daysBefore=` | 400 |

## Business rules (`services/events.service.js`)

1. `ticketsSold` cannot be greater than `capacity` → 400.
2. One venue can have only one event per day (venue is compared without case) → 409.

## Structure and request flow

```
parsers and static -> logger -> router -> (loadItem) -> (validate) -> controller
  -> service -> repository -> data/events.json
404 and all errors -> error-handler
```

Folders: `routes`, `controllers`, `services` (rules and schemas), `models` (file access), `middlewares`, `errors`, `views`, `public`, `lib`, `config`.

## Screenshots

Add to `docs/` and link here: list with filters, form with errors, details, 404, the `<script>alert(1)</script>` test.
