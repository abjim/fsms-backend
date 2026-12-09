# FSMS Backend (Field Service Management System API)

REST API for the **Field Service Management System (FSMS)**, managing field repair and maintenance workflows end to end: customer service requests, conflict-free technician dispatch, work order execution, service completion reports, itemized invoicing, audit logs, and SSLCommerz online payments.

<p align="center">
  <img src="./docs/preview.png" alt="FSMS Backend Swagger API Documentation Screenshot" width="100%" />
</p>

## Live & Relevant Links

- **Live API:** https://fsms-backend-beta.vercel.app
- **Swagger API Docs:** https://fsms-backend-beta.vercel.app/api-docs
- **Frontend Portal:** https://fsms-frontend-rose.vercel.app
- **Frontend Repository:** https://github.com/abjim/fsms-frontend
- **Postman Collection:** [docs/FSMS.postman_collection.json](./docs/FSMS.postman_collection.json)

---

## Main Technologies

- **Runtime & Framework:** Node.js, Express.js (`4.21`), TypeScript (`5.7`, Strict Mode)
- **Database & ORM:** PostgreSQL, Prisma ORM (`@prisma/client` `6.19`)
- **Authentication & Validation:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, Zod (`3.24`)
- **Security & Middleware:** Helmet (`8.0`), Express Rate Limit (`7.5`), CORS
- **API Documentation & Payments:** Swagger UI Express (`5.0`), Axios (`1.7`) for SSLCommerz gateway integration

---

## Main Features

### Customer
- Register, log in, refresh access tokens, and change password
- Browse active service categories and technicians with search, rating, and availability filters
- Submit service requests with priority (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), preferred date, time, and address
- Update or cancel pending service requests before technician dispatch
- View issued invoices and pay online via SSLCommerz (`INITIATE`, `SUCCESS`, `FAIL`, `CANCEL`, `IPN`, `WEBHOOK`)
- Rate and review technicians after work order completion

### Technician
- Update technician profile (bio, skills, experience years, hourly rate, city, service area)
- Configure weekly availability slots and toggle real-time online availability
- View assigned work orders and update visit lifecycle (`SCHEDULED` -> `EN_ROUTE` -> `IN_PROGRESS` -> `COMPLETED` / `CANCELLED`)
- Submit detailed service completion reports (problem found, work summary, parts used, labor hours, signature URL)

### Admin
- Manage service categories (create, update, soft delete)
- View all users, toggle user roles, and suspend or activate accounts
- Review and filter service requests and assign technicians with automated schedule overlap detection (`409 Conflict` guard)
- Generate itemized invoices (`laborCost`, `partsCost`, `tax`, `totalAmount`) for completed work orders
- Access operational dashboard metrics and system-wide audit logs

---

## Dependencies

### Production Dependencies
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `express` | `^4.21.2` | HTTP server and modular route handling |
| `@prisma/client` | `^6.19.3` | Type-safe PostgreSQL database client |
| `zod` | `^3.24.2` | Request payload validation and error formatting |
| `jsonwebtoken` | `^9.0.2` | Access and refresh JWT token generation and verification |
| `bcryptjs` | `^2.4.3` | Password hashing and verification |
| `axios` | `^1.7.9` | HTTP client for SSLCommerz payment initiation and validation |
| `helmet` | `^8.0.0` | Security HTTP headers |
| `express-rate-limit` | `^7.5.0` | IP-based rate limiting on `/api` routes |
| `cors` | `^2.8.5` | Cross-origin resource sharing configuration |
| `cookie-parser` | `^1.4.7` | HTTP cookie parsing for refresh token workflows |
| `swagger-ui-express` | `^5.0.1` | Interactive OpenAPI 3.0 documentation at `/api-docs` |
| `dotenv` | `^16.4.7` | Environment variable management |

### Dev Dependencies
| Package | Purpose |
| :--- | :--- |
| `typescript` (`^5.7.3`), `ts-node`, `ts-node-dev`, `@types/*` | TypeScript compilation and hot-reload dev server |
| `prisma` (`^6.19.3`) | Schema migrations, client generation, and database seeding |
| `eslint` (`^9.21.0`), `@eslint/js`, `typescript-eslint` | Static code analysis and TypeScript linting |

---

## Demo Accounts (Seeded Data)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@fsms.com` | `Admin@1234` |
| **Customer** | `customer@fsms.com` | `Customer@123` |
| **Technician** | `tech@fsms.com` | `Tech@1234` |

> Note: Demo accounts on the live database are shared, so password changes and admin suspension are protected. Register a new account to test account modification flows.

---

## Work Order Flow

Service requests start as `PENDING`. After admin dispatch:

`SCHEDULED -> EN_ROUTE -> IN_PROGRESS -> COMPLETED`

When assigning a technician, `scheduledDate` and slot time (`startTime` to `endTime`) must align with the technician's working hours (seeded technicians work Saturday to Thursday, 9:00 AM to 6:00 PM). Overlapping active work orders return `409 Conflict`.

---

## Local Setup Guide

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/abjim/fsms-backend.git
   cd fsms-backend
   npm install
   ```

2. **Create a `.env` file in the root directory** (refer to `.env.example`):
   ```env
   NODE_ENV=development
   PORT=5000
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
   JWT_ACCESS_SECRET="your_access_secret"
   JWT_ACCESS_EXPIRES_IN=7d
   JWT_REFRESH_SECRET="your_refresh_secret"
   JWT_REFRESH_EXPIRES_IN=30d
   BCRYPT_SALT_ROUNDS=12
   ADMIN_EMAIL=admin@fsms.com
   ADMIN_PASSWORD=Admin@1234
   SERVER_URL=http://localhost:5000
   SSL_STORE_ID=
   SSL_STORE_PASSWORD=
   SSL_IS_LIVE=false
   ```

3. **Push the Prisma schema, seed demo data, and start the dev server:**
   ```bash
   npx prisma db push
   npm run seed
   npm run dev
   ```
   > Note: `npm run seed` clears existing records before inserting demo seed data.

4. **Build and lint checks:**
   ```bash
   npm run lint
   npm run build
   ```

---

## API Endpoints Overview

Full request/response schemas are documented in [Swagger UI](https://fsms-backend-beta.vercel.app/api-docs) and [docs/FSMS.postman_collection.json](./docs/FSMS.postman_collection.json).

- **Auth:** `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh-token`, `POST /api/v1/auth/change-password`
- **Users & Technicians:** `GET/PATCH /api/v1/users/me`, `GET /api/v1/categories`, `GET /api/v1/technicians`, `GET /api/v1/technicians/:id`, `PUT /api/v1/technicians/availability`, `PATCH /api/v1/technicians/status`
- **Service Requests:** `POST/GET /api/v1/service-requests`, `GET /api/v1/service-requests/search?q=keyword`, `GET/PATCH/DELETE /api/v1/service-requests/:id`, `POST /api/v1/service-requests/:id/cancel`
- **Work Orders & Reports:** `POST /api/v1/work-orders/assign`, `GET /api/v1/work-orders`, `GET /api/v1/work-orders/my-assigned`, `GET /api/v1/work-orders/:id`, `PATCH /api/v1/work-orders/:id/status`, `POST /api/v1/service-reports`, `GET /api/v1/service-reports/work-order/:workOrderId`
- **Invoices & Payments:** `POST /api/v1/invoices/generate`, `GET /api/v1/invoices`, `GET /api/v1/invoices/:id`, `POST /api/v1/payments/initiate`, `POST /api/v1/payments/ssl/success|fail|cancel|ipn`, `POST /api/v1/payments/webhook`, `GET /api/v1/payments/my-history`, `GET /api/v1/payments/:id`
- **Reviews & Admin:** `POST /api/v1/reviews`, `GET /api/v1/reviews/technician/:technicianId`, `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/:id/status|role`, `GET /api/v1/admin/dashboard-stats`, `GET /api/v1/admin/audit-logs`

## Error Response Format

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "path": "email",
      "message": "Invalid email"
    }
  ]
}
```
