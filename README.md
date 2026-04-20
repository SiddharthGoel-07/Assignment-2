# Task Management API

A complete Node.js and Express.js backend API for Task Management with:
- User management in PostgreSQL
- Task management in MongoDB
- JWT authentication
- Joi request validation
- Global error handling
- Task reminders and completion webhooks
- Categories and tags

## Tech Stack

- Node.js
- Express.js
- PostgreSQL (`pg`)
- MongoDB (`mongoose`)
- `bcryptjs`
- `jsonwebtoken`
- `dotenv`
- `joi`

## Project Structure

```text
src/
  config/
    mongodb.js
    postgres.js
  controllers/
    authController.js
    categoryController.js
    taskController.js
  middleware/
    errorHandler.js
    notFound.js
    protect.js
    validate.js
  models/
    Category.js
    Task.js
    User.js
  routes/
    authRoutes.js
    categoryRoutes.js
    taskRoutes.js
  services/
    reminderService.js
    webhookService.js
  utils/
    AppError.js
    asyncHandler.js
    token.js
  validators/
    authValidators.js
    categoryValidators.js
    taskValidators.js
  app.js
  index.js
```

## Prerequisites

- Node.js 18+
- npm
- PostgreSQL 14+
- MongoDB 6+

## Clone and Install

```bash
git clone <your-repo-url>
cd task-management-api
npm install
```

## Local Database Setup

### PostgreSQL (Local)

1. Start PostgreSQL service.
2. Create database:

```sql
CREATE DATABASE task_management;
```

3. Make sure your PostgreSQL user has access to that database.
4. The `users` table is automatically created when the app starts.

### MongoDB (Local)

1. Start MongoDB service.
2. Use a URI like:

```text
mongodb://localhost:27017/task_management
```

No manual collection creation is required. Mongoose creates it on first insert.

## Environment Variables

Create a `.env` file in the project root (copy from `.env.example`).

```env
PORT=5000
JWT_SECRET=replace-with-strong-secret
JWT_EXPIRES_IN=7d
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=postgres
PG_DATABASE=task_management
MONGODB_URI=mongodb://localhost:27017/task_management
REMINDER_WEBHOOK_URL=https://webhook.site/your-unique-url
ANALYTICS_WEBHOOK_URL=https://webhook.site/your-unique-url
```

## Run the App

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

Server starts at:

```text
http://localhost:5000
```

## API Documentation

Base URL:

```text
http://localhost:5000
```

### Auth Endpoints (PostgreSQL)

#### 1) Register User

- Method: `POST`
- URL: `/api/auth/register`
- Auth required: No

Request body:

```json
{
  "name": "Shyam",
  "email": "shyam@example.com",
  "password": "secret123"
}
```

Success response (`201`):

```json
{
  "success": true,
  "message": "User registered successfully"
}
```

Validation error (`400`):

```json
{
  "success": false,
  "message": "Email must be valid"
}
```

#### 2) Login

- Method: `POST`
- URL: `/api/auth/login`
- Auth required: No

Request body:

```json
{
  "email": "shyam@example.com",
  "password": "secret123"
}
```

Success response (`200`):

```json
{
  "success": true,
  "token": "<jwt-token>"
}
```

Invalid credentials (`401`):

```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

#### 3) Get Profile

- Method: `GET`
- URL: `/api/auth/profile`
- Auth required: Yes (`Authorization: Bearer <token>`)

Success response (`200`):

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Shyam",
    "email": "shyam@example.com"
  }
}
```

Unauthorized (`401`):

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### Task Endpoints (MongoDB)

All task endpoints require:

```http
Authorization: Bearer <token>
```

#### 4) Create Task

- Method: `POST`
- URL: `/api/tasks`

Request body:

```json
{
  "title": "Finish assignment",
  "description": "Complete backend API",
  "dueDate": "2026-04-25T18:00:00.000Z",
  "category": "6801a1234567890abcde5678",
  "tags": ["backend", "urgent"],
  "status": "pending"
}
```

Success response (`201`):

```json
{
  "success": true,
  "data": {
    "_id": "6801a1234567890abcde1234",
    "title": "Finish assignment",
    "description": "Complete backend API",
    "dueDate": "2026-04-25T18:00:00.000Z",
    "category": "6801a1234567890abcde5678",
    "tags": ["backend", "urgent"],
    "status": "pending",
    "userId": "1",
    "createdAt": "2026-04-18T10:00:00.000Z",
    "updatedAt": "2026-04-18T10:00:00.000Z"
  }
}
```

Validation error (`400`):

```json
{
  "success": false,
  "message": "Title is required"
}
```

#### 5) Get All Tasks (Logged-in User Only)

- Method: `GET`
- URL: `/api/tasks`

Success response (`200`):

```json
{
  "success": true,
  "data": [
    {
      "_id": "6801a1234567890abcde1234",
      "title": "Finish assignment",
      "description": "Complete backend API",
      "dueDate": "2026-04-25T18:00:00.000Z",
      "category": "6801a1234567890abcde5678",
      "tags": ["backend", "urgent"],
      "status": "pending",
      "userId": "1",
      "createdAt": "2026-04-18T10:00:00.000Z",
      "updatedAt": "2026-04-18T10:00:00.000Z"
    }
  ]
}
```

#### 6) Get Single Task by ID

- Method: `GET`
- URL: `/api/tasks/:id`

Success response (`200`):

```json
{
  "success": true,
  "data": {
    "_id": "6801a1234567890abcde1234",
    "title": "Finish assignment",
    "description": "Complete backend API",
    "dueDate": "2026-04-25T18:00:00.000Z",
    "category": "6801a1234567890abcde5678",
    "tags": ["backend", "urgent"],
    "status": "pending",
    "userId": "1",
    "createdAt": "2026-04-18T10:00:00.000Z",
    "updatedAt": "2026-04-18T10:00:00.000Z"
  }
}
```

Forbidden (`403`) when task belongs to another user:

```json
{
  "success": false,
  "message": "Forbidden"
}
```

Not found (`404`):

```json
{
  "success": false,
  "message": "Task not found"
}
```

#### 7) Update Task (Partial)

- Method: `PATCH`
- URL: `/api/tasks/:id`

Request body (partial):

```json
{
  "status": "completed"
}
```

Success response (`200`):

```json
{
  "success": true,
  "data": {
    "_id": "6801a1234567890abcde1234",
    "title": "Finish assignment",
    "description": "Complete backend API",
    "dueDate": "2026-04-25T18:00:00.000Z",
    "category": "6801a1234567890abcde5678",
    "tags": ["backend", "urgent"],
    "status": "completed",
    "userId": "1",
    "createdAt": "2026-04-18T10:00:00.000Z",
    "updatedAt": "2026-04-18T10:30:00.000Z"
  }
}
```

Forbidden (`403`):

```json
{
  "success": false,
  "message": "Forbidden"
}
```

Validation error (`400`):

```json
{
  "success": false,
  "message": "At least one field is required for update"
}
```

#### 8) Delete Task

- Method: `DELETE`
- URL: `/api/tasks/:id`

Success response (`200`):

```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

Forbidden (`403`):

```json
{
  "success": false,
  "message": "Forbidden"
}
```

#### 9) Get Tasks With Filters

- Method: `GET`
- URL: `/api/tasks?category=<categoryId>&tags=backend,urgent`

Both filters are optional and can be combined. `tags` matches any task containing at least one of the provided tags.

### Categories (MongoDB)

All category endpoints require:

```http
Authorization: Bearer <token>
```

#### 10) Create Category

- Method: `POST`
- URL: `/api/categories`

Request body:

```json
{
  "name": "Work"
}
```

Success response (`201`):

```json
{
  "success": true,
  "data": {
    "_id": "6801a1234567890abcde9012",
    "name": "Work",
    "createdBy": "1",
    "createdAt": "2026-04-18T10:00:00.000Z",
    "updatedAt": "2026-04-18T10:00:00.000Z"
  }
}
```

#### 11) Get Categories

- Method: `GET`
- URL: `/api/categories`

Success response (`200`):

```json
{
  "success": true,
  "data": [
    {
      "_id": "6801a1234567890abcde9012",
      "name": "Work",
      "createdBy": "1",
      "createdAt": "2026-04-18T10:00:00.000Z",
      "updatedAt": "2026-04-18T10:00:00.000Z"
    }
  ]
}
```

#### 12) Update Category

- Method: `PATCH`
- URL: `/api/categories/:id`

Request body:

```json
{
  "name": "Personal"
}
```

#### 13) Delete Category

- Method: `DELETE`
- URL: `/api/categories/:id`

Success response (`200`):

```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

### Reminder and Completion Webhooks

- Reminder webhooks are sent in-memory about one hour before `dueDate` using `REMINDER_WEBHOOK_URL`.
- Completion webhooks are sent when a task transitions to `completed` using `ANALYTICS_WEBHOOK_URL`.
- Completion webhook retries happen after 1s, 2s, and 4s delays before logging a final failure.

### Global Error Response Format

All errors use this format:

```json
{
  "success": false,
  "message": "..."
}
```

Possible status codes used:
- `400 Bad Request`
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found`
- `500 Internal Server Error`

## Notes

- No secrets are hardcoded.
- JWT expiry is configurable via `JWT_EXPIRES_IN`.
- Tasks are isolated per authenticated user.
- Categories are user-owned and protected by the same JWT middleware.
- Reminder scheduling is in-memory and resets when the process restarts.
