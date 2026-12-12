# CourseMaster Backend API — Ironbat106 Edition

A maintained Node.js/Express API for the CourseMaster learning platform. The project uses MongoDB through Mongoose, JWT bearer authentication, bcrypt password hashing, and Zod request validation.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB local instance or Atlas connection string

## Setup

```bash
git clone https://github.com/ironbat106/CourseMaster_Backend.git
cd CourseMaster_Backend
npm install
cp .env.example .env
```

Update `.env` with a working `MONGODB_URI`, a long random `JWT_SECRET`, and a private `ADMIN_REGISTRATION_KEY`. Never commit `.env` or share these values.

Start the API:

```bash
npm run dev
```

The default API origin is `http://localhost:5000`; the API base path is `http://localhost:5000/api`. A health check is available at `GET /`.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | HTTP port; defaults to 5000 |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Signs and verifies access tokens |
| `ADMIN_REGISTRATION_KEY` | For admin signup | Allows a registrant to request the admin role |
| `EMAIL_SERVICE` | No | Nodemailer service, default `gmail` |
| `EMAIL_USER`, `EMAIL_PASSWORD` | No | Welcome email credentials |
| `FRONTEND_URL` | No | Link included in welcome email |
| `SEED_ADMIN_PASSWORD`, `SEED_STUDENT_PASSWORD` | Seed only | Private local seed account passwords |
| `ALLOW_DESTRUCTIVE_SEED` | Seed only | Must be `true` to run the destructive seed script |

## Seed data warning

`npm run seed` clears and recreates application collections. Use only against a disposable development database. The command intentionally refuses to run unless `ALLOW_DESTRUCTIVE_SEED=true` and both seed passwords are set. Do not point it at production data.

## API overview

All API routes are mounted under `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a student; optional private admin key |
| POST | `/auth/login` | Public | Authenticate with email and password |
| GET | `/auth/me` | Bearer token | Current account |
| GET | `/courses` | Public | Paginated public course list; answer keys omitted |
| GET | `/courses/:id` | Public | Public course detail; answer keys omitted |
| POST | `/enrollments/:courseId` | Student token | Enroll in a course |
| GET | `/enrollments/my` | Student token | Current student's enrollments |
| PATCH | `/enrollments/:enrollId/complete-lesson` | Student token | Record lesson completion for an owned enrollment |
| POST | `/assignments/submit` | Student token | Submit an assignment for an enrolled course lesson |
| GET | `/assignments/my` | Student token | Current student's submissions |
| GET | `/assignments/stats` | Student token | Assignment statistics for a course |
| POST | `/quizzes/submit` | Student token | Submit a quiz attempt |
| GET | `/quizzes/my` | Student token | Current student's quiz attempts |
| GET | `/quizzes/stats` | Student token | Quiz statistics for a course |
| GET | `/admin/courses/:id` | Admin token | Private course editor view, including quiz answer keys |
| POST | `/admin/courses` | Admin token | Create course |
| PATCH | `/admin/courses/:id` | Admin token | Update course |
| DELETE | `/admin/courses/:id` | Admin token | Delete course |
| GET | `/admin/enrollments` | Admin token | List/filter enrollments |
| GET | `/admin/assignments` | Admin token | List/filter assignment submissions (`courseId` query supported) |
| PATCH | `/admin/assignments/:id/review` | Admin token | Review a submission |
| GET | `/admin/analytics` | Admin token | Platform analytics |

Protected requests must send `Authorization: Bearer <token>`. The server checks the current account record on protected requests, so deleted or suspended accounts are denied and current roles are used for authorization.

## Security and behaviour notes

- Passwords are stored as bcrypt hashes; login uses hash comparison.
- Public course responses omit `correctIndex`; the admin course editor endpoint is role-protected.
- Students can only update progress for their own enrollments and lessons belonging to the enrolled course.
- Quiz answers are validated against the number of questions and each question's available option indices. Percentages use a 0–100 scale.
- CORS allows the API's GET, HEAD, POST, PUT, PATCH, and DELETE methods.

## Scripts

```bash
npm run dev       # nodemon server.js
npm start         # node server.js
npm run seed      # guarded destructive local seed
npm test          # focused regression tests
```

## Publish to GitHub

Create an empty repository with the target name under the `ironbat106` account, then run these commands from this project folder:

```bash
git init
git add .
git commit -m "Fix CourseMaster bugs and add regression checks"
git branch -M main
git remote add origin https://github.com/ironbat106/CourseMaster_Backend.git
git push -u origin main
```

## Repository

Target repository: https://github.com/ironbat106/CourseMaster_Backend
