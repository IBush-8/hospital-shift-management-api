# Hospital Shift Management API

A Node.js API for managing hospital staff shifts and shift-exchange requests.

I built this project to work on a backend problem with real business rules: employees need to see their shifts, request an exchange, and get the right approvals before anything changes.

## Main features
- User login with JWT
- Admin and user roles
- Create and assign shifts
- View personal shifts
- Create private or public shift-exchange requests
- User decision on a request
- Admin approval or rejection
- Swagger API documentation

This is an MVP and a learning project. It can still be improved, especially around automated tests, scheduling rules, and deployment.

## Tech stack
- Node.js
- Express 5
- MongoDB + Mongoose
- JWT
- bcryptjs
- Swagger
- Socket.IO is installed; real-time shift updates are planned, not a finished feature.

## How shift exchange works

A request can be private (sent to a specific employee) or public (available for another employee to accept).

1. An employee creates a shift-exchange request.
2. The other employee accepts or rejects it, depending on request type.
3. An admin reviews the request.
4. The exchange is completed only after the required approval.

## API documentation

Swagger UI: `http://localhost:3000/api/docs`

Base API path: `http://localhost:3000/api`

Protected routes use a Bearer token: `Authorization: Bearer <JWT_TOKEN>`.

## Run locally

```bash
git clone https://github.com/IBush-8/hospital-shift-management-api.git
cd hospital-shift-management-api
npm install
npm run dev
```

Configure the MongoDB connection and JWT secret in your `.env` file before starting.

## Example endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Login |
| POST | `/admin/add-user` | Create a user |
| GET | `/admin/users` | List users |
| POST | `/admin/add-shift` | Create a shift |
| GET | `/shift/shifts` | List shifts |
| GET | `/shift/my-shifts` | Get my shifts |
| POST | `/swap/request` | Create exchange request |
| GET | `/swap/public` | List public requests |
| GET | `/swap/my` | List my requests |

Use Swagger and route definitions for exact request and response schemas.

## Next improvements
- Automated tests
- Stronger validation for shift conflicts
- More complete scheduling rules
- Notifications
- Real-time updates
- Docker setup

## Author

[IBush-8](https://github.com/IBush-8) · [Portfolio](https://ibush8-portfolio.onrender.com)
