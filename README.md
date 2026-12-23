# Pollify

Create a poll, share its link and see the results. Each logged in user can vote once.

**Stack:** MongoDB, Express, React (Vite), Node. JWT access and refresh tokens in httpOnly cookies.

## Features
- Register, log in, log out, automatic token refresh
- Create and delete your own polls
- One vote per user per poll
- Results visible to the poll owner only
- Light and dark mode

## Setup
Requires Node 22.12+ and MongoDB (local or Atlas).

```bash
cd backend
# first set MONGODB_URI in .env, then run `node ../setup.js` for the token secrets
npm install
npm run dev           # http://localhost:8000
```

```bash
cd frontend
npm install
npm run dev           # http://localhost:5173
```

## Environment (backend/.env)
| Name | Meaning |
| --- | --- |
| PORT | API port |
| MONGODB_URI | Connection string without a database name |
| CORS_ORIGIN | Front end address |
| ACCESS_TOKEN_SECRET / REFRESH_TOKEN_SECRET | Long random strings |
| ACCESS_TOKEN_EXPIRY / REFRESH_TOKEN_EXPIRY | For example 1d and 10d |

## API (base `/api/v1`)
| Method | Route | Login | Body | Errors |
| --- | --- | --- | --- | --- |
| POST | /users/register | No | username, email, password | 400, 409 |
| POST | /users/login | No | email or username, password | 400, 401 |
| POST | /users/logout | Yes | | 401 |
| POST | /users/refresh-token | Cookie | | 401 |
| POST | /polls | Yes | question, options[] | 400, 401 |
| GET | /polls/my | Yes | | 401 |
| GET | /polls/:id | Yes | | 400, 401, 404 |
| DELETE | /polls/:id | Owner | | 400, 401, 403, 404 |
| POST | /polls/:id/vote | Yes | option | 400, 401, 404, 409 |
| GET | /polls/:id/stats | Owner | | 400, 401, 403, 404 |

## Pages
`/login`, `/register`, `/polls/my`, `/create`, `/polls/:id`, `/polls/:id/stats`

## Structure
```
backend/src    controllers, models, routes, middlewares, utils, db
frontend/src   pages, components, hooks, auth.jsx, api.js
```
