# Mini ERP + CRM Operations Portal

A full-stack ERP/CRM operations portal for wholesale and distribution businesses. The application manages customers, products, inventory, stock movements, and sales challans with role-based access control and transactional stock handling.

## Live Demo

* **Frontend:** `https://erp-h11kxim3q-pranjal-kumars-projects-b51dc07b.vercel.app`
* **Backend API:** `https://erp-crm-jke0.onrender.com`
* **GitHub:** `https://github.com/Generally-general/erp-crm`

## Test Credentials

| Role      | Email                | Password     |
| --------- | -------------------- | ------------ |
| Admin     | `admin@test.com`     | `password123` |
| Sales     | `sales@test.com`     | `password123` |
| Warehouse | `warehouse@test.com` | `password123` |
| Accounts  | `accounts@test.com`  | `password123` |

---

## Features

### Authentication & Authorization

* JWT-based authentication
* Role-based access control
* Roles:

  * Admin
  * Sales
  * Warehouse
  * Accounts
* Protected REST APIs
* Role-based frontend actions

### Customer CRM

* Create customers
* Edit customers
* Search customers
* View customer details
* Add follow-up notes
* Follow-up dates
* Customer status management
* Customer types:

  * Retail
  * Wholesale
  * Distributor

### Product Management

* Add products
* Edit products
* Search products
* SKU management
* Product categories
* Unit pricing
* Warehouse assignment
* Minimum stock levels

### Inventory

* Current stock monitoring
* Low-stock detection
* Out-of-stock detection
* Stock movement history
* IN/OUT movement tracking
* Movement reason
* Created-by tracking
* Timestamp tracking

### Sales Challans

* Create sales challans
* Select customers
* Add multiple products
* Specify quantities
* Automatically generated challan numbers
* Draft and confirmed states
* View challan details
* Confirm challans
* Automatic stock deduction
* Insufficient-stock protection
* Product snapshot stored with challan items

---

## Tech Stack

### Frontend

* React
* TypeScript
* React Router
* Tailwind CSS v4
* Axios
* Lucide React

### Backend

* Node.js
* Express.js
* TypeScript
* Prisma ORM
* JWT
* Zod
* bcrypt

### Database

* PostgreSQL

### Deployment

* Frontend: Vercel / Netlify / Render
* Backend: Render / Railway
* Database: Neon / Supabase / Render PostgreSQL

---

## Architecture

```text
                    ┌──────────────────┐
                    │     React UI     │
                    │  TypeScript +    │
                    │   Tailwind CSS   │
                    └────────┬─────────┘
                             │
                           Axios
                             │
                             ▼
                    ┌──────────────────┐
                    │   Express API    │
                    │   TypeScript     │
                    └────────┬─────────┘
                             │
                 ┌───────────┴───────────┐
                 │                       │
          Authentication             Controllers
             + RBAC                       │
                                         ▼
                                  ┌──────────────┐
                                  │    Prisma    │
                                  │     ORM      │
                                  └──────┬───────┘
                                         │
                                         ▼
                                  ┌──────────────┐
                                  │  PostgreSQL  │
                                  └──────────────┘
```

---

## Project Structure

```text
CRM/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── server.ts
│   │
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── services/
    │   └── utils/
    │
    ├── .env
    ├── package.json
    └── ...
```

---

# API Overview

## Authentication

### Login

```http
POST /auth/login
```

Example:

```json
{
  "email": "admin@test.com",
  "password": "password"
}
```

Returns a JWT token and authenticated user's role.

---

## Customers

```http
GET    /customers
POST   /customers
GET    /customers/:id
PATCH  /customers/:id
POST   /customers/:id/followup
```

Pagination:

```http
GET /customers?page=1&limit=10
```

---

## Products

```http
GET    /products
POST   /products
PATCH  /products/:id
```

Pagination:

```http
GET /products?page=1&limit=10
```

---

## Stock

```http
GET /products/stock/logs
```

Returns stock movement history including:

* Product
* Quantity
* Movement type
* Reason
* Created by
* Timestamp

---

## Challans

```http
GET   /challans
POST  /challans
GET   /challans/:id
PATCH /challans/:id/confirm
```

Challan creation creates a **Draft**.

Confirmation performs the stock deduction and changes the status to **Confirmed**.

---

# Business Logic

## Challan Confirmation

Stock is not reduced when a challan is created as a draft.

The flow is:

```text
Create Challan
      │
      ▼
    DRAFT
      │
      ▼
Review
      │
      ▼
Confirm
      │
      ├── Check stock
      │
      ├── Deduct stock
      │
      ├── Create OUT movement
      │
      └── Mark challan CONFIRMED
```

All confirmation operations are performed inside a database transaction.

Stock deduction uses a conditional database update:

```text
currentStock >= requestedQuantity
```

This prevents stock from becoming negative during concurrent requests.

If stock is insufficient, the transaction fails and no partial changes are committed.

---

# Product Snapshot

Challan items store product information at the time of creation instead of relying only on the current product record.

This ensures historical challans remain meaningful even if product information changes later.

For example:

```json
{
  "productId": 1,
  "productName": "Laptop",
  "sku": "LP1001",
  "unitPrice": 50000,
  "quantity": 2
}
```

---

# Validation

Backend request validation is handled using Zod.

Invalid requests return HTTP `400 Bad Request` with validation details.

Examples of validation include:

* Required fields
* Email format
* Mobile number format
* Positive quantities
* Non-negative prices
* Valid customer types
* Valid customer statuses
* Valid product IDs

---

# Pagination

List endpoints support pagination using:

```text
?page=1&limit=10
```

The API returns:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

The maximum page size is limited to prevent unnecessarily large responses.

---

# Role Permissions

| Feature          | Admin | Sales | Warehouse | Accounts |
| ---------------- | ----: | ----: | --------: | -------: |
| Dashboard        |     ✓ |     ✓ |         ✓ |        ✓ |
| View Customers   |     ✓ |     ✓ |         ✓ |        ✓ |
| Manage Customers |     ✓ |     ✓ |         — |        — |
| View Products    |     ✓ |     ✓ |         ✓ |        ✓ |
| Manage Products  |     ✓ |     — |         ✓ |        — |
| View Stock       |     ✓ |     ✓ |         ✓ |        ✓ |
| Create Challan   |     ✓ |     ✓ |         — |        — |
| Confirm Challan  |     ✓ |     ✓ |         — |        — |

Backend authorization is enforced independently of the frontend UI.

---

# Environment Variables

## Backend

Create `backend/.env`:

```env
PORT=5000

DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"

JWT_SECRET="your_secure_jwt_secret"
```

## Frontend

Create `frontend/.env`:

```env
VITE_API_URL="http://localhost:5000"
```

For production:

```env
VITE_API_URL="https://erp-crm-jke0.onrender.com"
```

Environment files containing secrets should never be committed to Git.

---

# Running Locally

## Prerequisites

* Node.js 20+
* PostgreSQL
* npm

## Backend

```bash
cd backend
npm install
```

Create `.env` and configure `DATABASE_URL` and `JWT_SECRET`.

Generate Prisma Client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate deploy
```

Start development server:

```bash
npm run dev
```

The API runs on:

```text
http://localhost:5000
```

### Production build

```bash
npm run build
npm start
```

---

## Frontend

```bash
cd frontend
npm install
```

Create `.env`:

```env
VITE_API_URL="http://localhost:5000"
```

Start development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

---

# Deployment

## Database

A managed PostgreSQL provider such as Neon, Supabase, or Render PostgreSQL can be used.

Configure:

```env
DATABASE_URL="..."
```

on the backend hosting platform.

Run:

```bash
npx prisma generate
npx prisma migrate deploy
```

before starting the server.

## Backend

Recommended configuration:

```text
Build Command:
npm install && npx prisma generate && npm run build

Start Command:
npm start
```

Required environment variables:

```text
DATABASE_URL
JWT_SECRET
PORT
```

## Frontend

Build command:

```text
npm run build
```

Set:

```text
VITE_API_URL=https://erp-crm-jke0.onrender.com
```

The generated frontend can then be served using the hosting provider's static site service.

---

# Git Workflow

The project uses Git for source control.

Example:

```bash
git add .
git commit -m "Add inventory management"
git push
```

Environment files and generated dependencies are excluded through `.gitignore`.

---

# API Documentation

The API can be tested using the provided Postman collection.

Import the collection into Postman and configure the backend base URL.

Authentication uses:

```text
Authorization: Bearer <JWT_TOKEN>
```

---

# Assumptions

* The application is intended for internal employees.
* Customer follow-up history is represented through the customer's follow-up notes/date.
* Product stock is maintained at the warehouse level represented by the product's warehouse field.
* Challans are created as drafts and must be explicitly confirmed.
* Confirming a challan reduces stock.
* Cancelled challans do not reduce stock.
* Product information is snapshotted in challan items for historical consistency.
* JWT authentication is sufficient for the scope of this assignment.
* PostgreSQL is used as the production database.

---

# Known Limitations

* No invoice generation module is included because it was outside the required core scope.
* No purchase order module is included because it was outside the required core scope.
* Product image uploads are not implemented.
* PDF invoice/challan export is not implemented.
* Advanced analytics and reporting are not included.
* Stock adjustment UI is intentionally limited to the defined inventory/challan workflows.

---

# Security Considerations

* Passwords are hashed using bcrypt.
* Authentication uses signed JWT tokens.
* Protected API routes require authentication.
* Role-based authorization is enforced on the backend.
* Environment variables are used for secrets and database credentials.
* Input data is validated before database operations.
* Stock updates are performed transactionally.

---

# License

This project was created as a technical assessment project.

# Postman Collection Link
https://kumarpranjal4-4133279.postman.co/workspace/Pranjal-Kumar's-Workspace~6a72d1d1-7e0c-477b-8d42-c276c5778e71/collection/49344910-4b7df0b0-2e8d-4c2c-be74-d69a3d320448?action=share&creator=49344910
