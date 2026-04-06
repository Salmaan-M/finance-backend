# Finance Data Processing and Access Control Backend

Backend API for a finance dashboard with role-based access control, financial record management, and summary analytics.

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- Jest + Supertest for API tests

## Features

- User registration and login
- Roles: `viewer`, `analyst`, `admin`
- User status management (`isActive`)
- Record CRUD with soft delete
- Filtering, search, and pagination for records
- Dashboard summary APIs:
  - Total income
  - Total expense
  - Net balance
  - Category totals
  - Monthly totals
  - Recent activity
- Rate limiting on auth routes

## Access Control Matrix

- `viewer`
  - Can access dashboard summary APIs
  - Cannot create/update/delete records
  - Cannot manage users
- `analyst`
  - Can read records
  - Can access dashboard summary APIs
  - Cannot create/update/delete records
  - Cannot manage users
- `admin`
  - Full access to records and users

## API Endpoints

### Auth

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user and get JWT

### Users (Admin only)

- `GET /api/users` - List users
- `PUT /api/users/:id` - Update `role` and/or `isActive`

### Records

- `POST /api/records` - Create record (`admin`)
- `GET /api/records` - List records with filters (`analyst`, `admin`)
- `PUT /api/records/:id` - Update record (`admin`)
- `DELETE /api/records/:id` - Soft delete record (`admin`)

### Dashboard Summaries

- `GET /api/records/summary` (`viewer`, `analyst`, `admin`)
- `GET /api/records/summary/category` (`viewer`, `analyst`, `admin`)
- `GET /api/records/summary/monthly` (`viewer`, `analyst`, `admin`)
- `GET /api/records/summary/recent` (`viewer`, `analyst`, `admin`)

## Query Options (`GET /api/records`)

- `type=income|expense`
- `category=<text>`
- `search=<text>` (matches notes/category)
- `startDate=<ISO date>&endDate=<ISO date>`
- `page=<number>&limit=<number>`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` file in project root (copy from `.env.example`):

```bash
cp .env.example .env
```

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

3. Start server:

```bash
node src/server.js
```

Server runs on port `5000`.

## Running Tests

```bash
npm test
```

## Postman Collection

- Import `Finance-Backend.postman_collection.json` into Postman.
- Set `baseUrl` (default: `http://localhost:5000`).
- Run `Auth -> Login` first to auto-store `token`.
- Set `userId` and `recordId` variables for update/delete requests.

## API Documentation

- Postman collection is available in this repository as `Finance-Backend.postman_collection.json`.
- Import the collection into Postman to test all endpoints.
- Set `baseUrl` to your running API URL (for local: `http://localhost:5000`).
- Run `Auth -> Login` first so the `token` variable is auto-filled for protected routes.

## Validation and Error Handling

- Required fields are validated for auth and record creation
- Role and status update validation is enforced in user update API
- Inactive users are blocked at auth and protected routes
- Consistent status codes (`400`, `401`, `403`, `404`, `500`)

## Security Notes

- Passwords are hashed with bcrypt
- Registration response does not expose password
- JWT required for protected routes
- Rate limit applied to auth endpoints

## Assumptions and Tradeoffs

- Uses MongoDB and Mongoose models for persistence
- Uses soft delete for records (`isDeleted`) to preserve history
- Focused on assignment-level backend design, not full production hardening
- Test suite uses mocked model behavior to keep tests deterministic and fast
