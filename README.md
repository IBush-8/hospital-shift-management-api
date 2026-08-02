# 🏥 Hospital Shift Management System API

<p align="center">
  Backend API for managing hospital employee shifts, assignments and shift exchange requests.
</p>

<p align="center">
  <b>Built by IBush-8</b><br>
  Backend Developer | Node.js Developer
</p>

---

## 📌 About The Project

**Hospital Shift Management System** is an MVP backend project designed to solve a real-world hospital management problem:

> Managing employee shifts and allowing staff members to exchange shifts through a controlled approval system.

This is one of my first serious backend projects, built while improving my backend engineering skills.

The API architecture may still have areas that can be improved as the project evolves, but this project demonstrates practical experience with:

- REST API design
- Authentication & Authorization
- JWT security
- Role-based permissions
- MongoDB & Mongoose
- Middleware architecture
- Business logic implementation
- API documentation with Swagger

---

# 🚀 Tech Stack

| Technology | Usage |
|---|---|
| Node.js | Backend runtime |
| Express.js | API framework |
| MongoDB | Database |
| Mongoose | ODM |
| JWT | Authentication |
| Swagger | API Documentation |

---

# ✨ Features

## 🔐 Authentication

- Login with personnel code and password
- JWT token authentication
- Protected API routes

---

## 👨‍💼 Admin Management

Admin can:

- Create users
- Create shifts
- Update users
- Enable / Disable users
- Manage hospital staff

---

## 🏥 Shift Management

System supports:

- Creating hospital shifts
- Assigning users to shifts
- Viewing available shifts
- Viewing personal schedules

Supported shifts:

```
morning
evening
night
```

---

## 🔄 Shift Exchange System

Users can request shift swaps.

### Private Swap Flow

```
User A
  |
  ▼
User B
  |
Accepted
  |
  ▼
Admin Approval
  |
  ▼
Swap Completed
```

### Public Swap Flow

```
User A
  |
  ▼
Public Requests
  |
  ▼
First User Accepts
  |
  ▼
Admin Approval
  |
  ▼
Swap Completed
```

---

# 📂 Project Structure

```
src
│
├── controllers
├── models
├── routes
├── middleware
├── config
└── app.js
```

---

# 📖 API Documentation

Swagger UI:

```
http://localhost:3000/api/docs
```

Base URL:

```
http://localhost:3000/api
```

---

# 🔑 Authentication

Protected routes require:

```
Authorization: Bearer <JWT_TOKEN>
```

---

# 🔐 Authentication API

## Login

```
POST /auth/login
```

### Request

```json
{
  "personnelCode": "1001",
  "password": "123456"
}
```

### Response

```json
{
  "message": "Login successful",
  "token": "<JWT_TOKEN>"
}
```

---

# 👑 Admin API

## Create User

```
POST /admin/add-user
```

Request:

```json
{
  "name": "Ali Mohammadi",
  "personnelCode": "1001",
  "password": "123456",
  "role": "user"
}
```

Roles:

```
admin
user
```

---

## Get Users

```
GET /admin/users
```

Optional filters:

```
name
personnelCode
role
department
```

Example:

```
GET /admin/users?department=ICU
```

---

## Create Shift

```
POST /admin/add-shift
```

Request:

```json
{
  "date": "2026-06-20",
  "shiftType": "morning"
}
```

---

# 👨‍⚕️ Shift API

## Get Shifts

```
GET /shift/shifts
```

Filters:

```
date
shiftType
```

---

## Assign Users To Shift

```
POST /shift/assignment
```

Request:

```json
{
  "shiftId": "SHIFT_ID",
  "userIds": [
    "USER_ID_1",
    "USER_ID_2"
  ]
}
```

---

## Get My Shifts

```
GET /shift/my-shifts
```

Returns current user's assigned shifts.

---

# 🔄 Swap API

## Create Swap Request

```
POST /swap/request
```

Public request:

```json
{
  "fromAssignmentId": "FROM_ASSIGNMENT_ID",
  "toAssignmentId": "TO_ASSIGNMENT_ID",
  "isPublic": true,
  "note": "Optional note"
}
```

Private request:

```json
{
  "fromAssignmentId": "FROM_ASSIGNMENT_ID",
  "toAssignmentId": "TO_ASSIGNMENT_ID",
  "targetUser": "TARGET_USER_ID",
  "isPublic": false,
  "note": "Optional note"
}
```

---

## Get Public Requests

```
GET /swap/public
```

---

## Get My Requests

```
GET /swap/my
```

---

## User Decision

```
PATCH /swap/:id/user-decision
```

Request:

```json
{
  "action": "accepted"
}
```

or

```json
{
  "action": "rejected"
}
```

---

## Admin Decision

```
PATCH /swap/:id/admin-decision
```

Request:

```json
{
  "action": "approved"
}
```

or

```json
{
  "action": "rejected"
}
```

---

# 🧠 What This Project Shows

This project demonstrates experience with:

✅ Backend architecture  
✅ API development  
✅ Authentication systems  
✅ Database modeling  
✅ Real-world business rules  
✅ Clean project organization  

---

# 🚧 Future Improvements

- Real-time shift updates with Socket.IO
- Notification system
- Automated shift scheduling
- Better testing coverage
- Docker deployment
- Cloud deployment

---

# 👨‍💻 Developer

## IBush-8

Backend Developer focused on building practical systems and improving through real-world projects.

GitHub:

https://github.com/IBush-8

linkdin:

https://www.linkedin.com/in/amir-mohammad-maleki-53511a424/