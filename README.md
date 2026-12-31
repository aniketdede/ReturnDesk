# ReturnDesk

A returns desk for a small online store. Support agents raise return requests, review them, approve or reject them, record the resolution, add notes and close them out.

**Live app:** https://return-desk-beige.vercel.app

## Features

- Create requests with a system-generated reference (`RD-000001`)
- Server-side search (customer name, email, order number, reference), status and reason filters, sorting and paging
- Fixed status lifecycle, with only the legal actions shown for each request
- Append-only notes
- Editing before a decision, and soft removal of Open or Rejected requests
- Loading, empty and error states, with a layout usable at 375px

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, PostgreSQL (Neon), Prisma 6, Zod 4. Deployed on Vercel.

## Run it locally

You need Node.js 20.19 or newer and an empty PostgreSQL database.

```bash
git clone https://github.com/aniketdede/ReturnDesk.git
cd ReturnDesk
npm install
cp .env.example .env        # then set DATABASE_URL in .env
npx prisma migrate deploy   # creates tables, indexes and constraints
npx prisma db seed          # loads 35 sample requests
npm run dev                 # http://localhost:3000
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. With Neon, use the direct (non-pooled) string. |

> **Warning:** the seed script deletes all existing requests and notes before inserting sample data.

## Business rules

| Rule | How the server enforces it |
|---|---|
| Status flow: Open → In Review → Approved → Completed, or In Review → Rejected | Transition map in `src/lib/rules.ts` |
| Approval needs a resolution; only a refund has an amount, which must be above zero | Status endpoint, backed by database check constraints |
| One live request per order and item | Partial unique index in PostgreSQL |
| Customer and item details lock once decided | Conditional update limited to Open and In Review |
| Removal keeps the record and is allowed only for Open or Rejected | `deletedAt` timestamp |

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/requests` | List requests |
| POST | `/api/requests` | Create a request |
| GET | `/api/requests/:id` | One request with its notes |
| PATCH | `/api/requests/:id` | Edit an undecided request |
| DELETE | `/api/requests/:id` | Remove a request (204) |
| POST | `/api/requests/:id/status` | Change status |
| POST | `/api/requests/:id/notes` | Add a note |

`:id` is the numeric `id`, not the reference.

**List parameters:** `q`, `status`, `reason`, `sort` (`createdAt`, `customerName`, `orderNo`, `status`), `order` (`asc`, `desc`), `page`, `pageSize` (default 10, maximum 100).

**Create body:**

```json
{
  "customerName": "Asha Patil",
  "customerEmail": "asha@example.com",
  "customerPhone": null,
  "orderNo": "ORD-2001",
  "itemName": "Insoles",
  "quantity": 1,
  "reason": "DAMAGED"
}
```

`reason` is one of `DAMAGED`, `WRONG_ITEM`, `SIZE_ISSUE`, `NOT_AS_DESCRIBED`, `CHANGED_MIND`.

**Approve with a refund:** `{ "status": "APPROVED", "resolution": "REFUND", "refundAmount": 499 }`

**Add a note:** `{ "body": "Customer sent photos." }`

### Responses and errors

Success responses return `{ "data": ... }`; the list also returns `page`, `pageSize` and `total`. A removal returns no body. Errors share one shape:

```json
{ "error": { "code": "ILLEGAL_TRANSITION", "message": "Cannot move from OPEN to COMPLETED" } }
```

| Status | Meaning |
|---|---|
| 400 | Invalid JSON or input |
| 404 | Unknown endpoint, or request missing or removed |
| 405 | Method not allowed |
| 409 | Conflicts with current state: illegal transition, duplicate, locked, cannot remove |
| 422 | Resolution or refund amount rules not met |
| 500 | Unexpected error |

## Project structure

```
prisma/          schema, migration, seed script
src/app/api/     route handlers
src/app/         list, create and detail screens
src/components/  shared request form fields
src/lib/         rules, validation, error handling, database client
```

## Design decisions

- **Route handlers instead of a separate Express service:** one codebase and one deployment, enough for this scope.
- **Database-level duplicate protection:** checking first and then inserting can let two simultaneous requests through. A partial unique index on order number and item name (case-insensitive) cannot.
- **Conditional updates:** a status change applies only if the status is still the one that was read, so two agents cannot silently overwrite each other.
- **A status endpoint instead of `PATCH` with a status field:** transitions have their own rules and inputs, kept apart from editing details.
- **Soft delete with `deletedAt`:** removal is separate from the lifecycle, so the request keeps its last status.
- **Reference derived from the id:** unique without a second column or counter.
- **One transition map:** the API enforces it and the detail screen reads it to decide which buttons to show.

## Assumptions

- An order belongs to one customer, so order number and item name identify a duplicate.
- Rejection happens from In Review.
- Open and In Review requests can be edited.
- A removed request no longer blocks a new one for the same item.
- Refund amounts are in rupees.
- There is no order catalogue, so order numbers, items and refund amounts are not checked against a purchase.

## Limitations and next steps

- No authentication, so anyone with the URL can act as an agent.
- No automated tests. The next step would be API tests for the five business rules.
- Status, reason and resolution values are listed again in the UI code instead of being derived from the Prisma enums.
- Reference search needs the number (`12`) or the full form (`RD-000012`).

## Time spent

About 5-7 hours of active work on 31 December 2026. AI tools were used during development, as the brief permits.