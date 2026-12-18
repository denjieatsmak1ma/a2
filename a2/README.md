# Assignment 2 — Web Application Architecture with Express

**Variant:** Library (books) — *replace with your variant if different*
**Stack:** Node.js, Express 5, EJS. No other runtime packages (`supertest` is a dev dependency for tests only).

## How to run

```bash
npm install
STUDENT_NAME="Your Full Name" STUDENT_ID="12345678" npm start   # http://localhost:3000
npm run dev     # node --watch server.js
npm test        # node:test + Supertest (A1 calculator tests included)
```

## Structure

```
app.js, server.js        app configuration / listen only
routes/                  pages, items, api, calculator routers
controllers/             items, calculator (req/res only, no fs)
services/                items.service.js (rules, filtering, sorting; no req/res)
models/                  items.repository.js (fs/promises), items.schema.js
middlewares/             logger, validate, load-item, form-context, flash, not-found, error-handler
views/                   partials (header, footer), books/{list,show,form}, error, calculator, home, about
lib/                     calculator.js (A1), errors.js, validation.js
data/books.json          10 seed records
```

Middleware order in `app.js`: parsers and static → logger → routes → not found → error handler.

## Pages

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | / | Home | 200 | |
| GET | /books | List, search, filter, sort, pagination | 200 | 400 invalid query |
| GET | /books/new | Empty form | 200 | |
| POST | /books | Create | 303 → /books/:id?msg=created | 400 form with errors, 409 duplicate ISBN |
| GET | /books/:id | Details | 200 | 404 |
| GET | /books/:id/edit | Filled form | 200 | 404 |
| POST | /books/:id | Update | 303 → /books/:id?msg=updated | 400, 404, 409 |
| POST | /books/:id/delete | Delete (browser confirm) | 303 → /books?msg=deleted | 404 |
| GET | /calculator | A1 calculator | 200 | 400 |
| GET | /about | Name, ID, variant, domain | 200 | |

List query: `?q=` (title/author/notes, case-insensitive), `?genre=`, `?sort=title|author|year|pages`, `?order=asc|desc`, `?page=&limit=`. Invalid values return 400.

## JSON API

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| GET | /api/books | 200 array (same q / genre / sort / order; `page`+`limit` optional) | 400 |
| GET | /api/books/:id | 200 object | 404 `{ "error": "NotFound", "message": "…" }` |
| GET | /api/calculate?a=&op=&b= | 200 result | 400 JSON |

## Business rule (service layer)

**ISBN is unique.** Creating or updating a book with an ISBN that belongs to another book (dashes ignored) throws `409 Conflict` from `items.service.js`. On the form the message appears under the ISBN field; on the API it is JSON.

## Screenshots

Add: list with filters, form with errors, details, 404, `<script>alert(1)</script>` test.
