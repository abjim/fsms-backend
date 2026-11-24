# Field Service Management System Backend

Field Service Management System (FSMS) is a backend API for managing field repair and maintenance operations. Customers can submit service requests, and admins can review requests and assign technicians based on their availability without overlapping schedules. Technicians update job progress and file completion reports, and admins generate invoices that customers pay online via SSLCommerz.

This is the backend part of the project (Assignment 6).

## Live Link

- Live API: https://fsms-backend-beta.vercel.app
- API Docs (Swagger): https://fsms-backend-beta.vercel.app/api-docs
- Postman Collection: [docs/FSMS.postman_collection.json](./docs/FSMS.postman_collection.json)

## Admin Credentials

```text
Email: admin@fsms.com
Password: Admin@1234
```

Other test accounts (from seed data):

| Role | Email | Password |
|------|-------|----------|
| Customer | customer@fsms.com | Customer@123 |
| Technician | tech@fsms.com | Tech@1234 |

These demo accounts are shared on the live server, so their password can not be changed and the main admin role/status is protected. Register a new user if you want to test password change or user suspension.

## Technologies

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma
- JWT
- Zod
- SSLCommerz
- Helmet & Express Rate Limit
- Swagger UI

## Features

### Customer
- Register and login
- Browse service categories and technicians with search and filter
- Submit service requests with preferred date, time and priority
- Update or cancel pending service requests
- View invoices and pay online with SSLCommerz
- Give review and rating after the work order is completed

### Technician
- Update profile (skills, bio, experience, hourly rate, service area)
- Set weekly availability slots and toggle online availability
- View assigned work orders
- Update visit status (`EN_ROUTE`, `IN_PROGRESS`, `COMPLETED`)
- Submit service completion report with problem found, parts used and labor hours

### Admin
- Manage service categories (create, update, soft delete)
- See all users, change roles or suspend/activate users
- View and filter all service requests
- Dispatch technicians to work orders with overlap conflict check
- Generate invoices for completed jobs
- Dashboard stats and system audit logs

## Work Order Flow

Service requests start as `PENDING`. After admin dispatch:

`SCHEDULED -> EN_ROUTE -> IN_PROGRESS -> COMPLETED`

Technician can mark a scheduled order as `CANCELLED` before work is completed. Customer can cancel or soft delete a service request before it is assigned.

When assigning a technician, `scheduledDate` and slot time (`startTime` to `endTime`) must match the technician's working hours. The seeded and newly registered technicians work Saturday to Thursday, 9am to 6pm. If the technician already has an active work order overlapping that time on the same day, the API returns `409 Conflict`.

## Run Locally

```bash
git clone https://github.com/abjim/fsms-backend.git
cd fsms-backend
npm install
```

Create a `.env` file in the root folder (check `.env.example` for the variables).

```bash
npx prisma db push
npm run seed
npm run dev
```

Note: `npm run seed` deletes all old data before adding the demo data.

## API Endpoints

Full list of endpoints is in the Postman collection and Swagger UI. Main endpoints:

**Auth**
- POST `/api/v1/auth/register`
- POST `/api/v1/auth/login`
- POST `/api/v1/auth/refresh-token`
- POST `/api/v1/auth/change-password`

**Users & Technicians**
- GET `/api/v1/users/me`
- PATCH `/api/v1/users/me`
- GET `/api/v1/categories`
- GET `/api/v1/technicians`
- GET `/api/v1/technicians/:id`
- PUT `/api/v1/technicians/availability`
- PATCH `/api/v1/technicians/status`

**Service Requests**
- POST `/api/v1/service-requests`
- GET `/api/v1/service-requests`
- GET `/api/v1/service-requests/search?q=keyword`
- GET `/api/v1/service-requests/:id`
- PATCH `/api/v1/service-requests/:id`
- POST `/api/v1/service-requests/:id/cancel`
- DELETE `/api/v1/service-requests/:id`

**Work Orders & Service Reports**
- POST `/api/v1/work-orders/assign`
- GET `/api/v1/work-orders`
- GET `/api/v1/work-orders/my-assigned`
- GET `/api/v1/work-orders/:id`
- PATCH `/api/v1/work-orders/:id/status`
- POST `/api/v1/service-reports`
- GET `/api/v1/service-reports/work-order/:workOrderId`

**Invoices & Payments**
- POST `/api/v1/invoices/generate`
- GET `/api/v1/invoices`
- GET `/api/v1/invoices/:id`
- POST `/api/v1/payments/initiate`
- POST `/api/v1/payments/ssl/success`
- POST `/api/v1/payments/ssl/fail`
- POST `/api/v1/payments/ssl/cancel`
- POST `/api/v1/payments/ssl/ipn`
- POST `/api/v1/payments/webhook`
- GET `/api/v1/payments/my-history`
- GET `/api/v1/payments/:id`

**Reviews & Admin**
- POST `/api/v1/reviews`
- GET `/api/v1/reviews/technician/:technicianId`
- GET `/api/v1/admin/users`
- PATCH `/api/v1/admin/users/:id/status`
- PATCH `/api/v1/admin/users/:id/role`
- GET `/api/v1/admin/dashboard-stats`
- GET `/api/v1/admin/audit-logs`

In Postman run the login requests first and copy `data.accessToken` into the collection `token` variable. In Swagger UI click `Authorize` at the top right and paste `data.accessToken`.

## Error Response

All errors are sent in this format:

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

## Payment

Customer can pay an invoice only after the work order is `COMPLETED` and admin generates an invoice. Call `/api/v1/payments/initiate` with `invoiceId`. It returns a `gatewayUrl`, open it in the browser and complete the payment on the SSLCommerz sandbox page. There is no frontend, so after paying the gateway hits the callback endpoint which returns JSON and marks both payment (`COMPLETED`) and invoice (`PAID`).

On the live server SSLCommerz sandbox credentials are configured (`SSL_IS_LIVE=false`).

## TODO

- Email notification when a technician is assigned to a work order
- Image upload support for completed service reports
