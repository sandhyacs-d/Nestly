# Nestly

A full-stack rental and roommate-finding platform built with the MERN stack.

- **Live site:** https://nestly-9b8a.onrender.com
- **API docs:** https://nestly-api-aeno.onrender.com/api-docs

## Try it

| Role | Email | Password |
|---|---|---|
| Renter | demo.renter@example.com | nestly710 |
| Owner | demo.owner@example.com | ownersnest12 |

Account changes are disabled for demo accounts. If the site has been idle, the first request may take a little while.

## Screenshots

| Home | Owner dashboard |
|---|---|
| ![Nestly Home](docs/home.png) | ![Owner dashboard](docs/owner-dashboard.png) |

| Roommate discovery | Chat |
|---|---|
| ![Discover roommates](docs/discover.png) | ![Chat](docs/chat.png) |

## Features

**Renters**
- Search, filter and sort rental listings, and save favorites
- Send enquiries and track their status
- Create a roommate profile, discover renters and send requests
- Chat in real time with accepted roommates

**Owners**
- Create, edit and manage listings
- Accept or reject enquiries and reply by email

**Admins**
- View platform statistics
- Manage user roles and suspensions

**Everyone**
- Real-time notifications and unread message counts
- Account settings, password change, deactivation and reactivation

## Tech stack

- **Frontend:** React 19, Vite, React Router 7, Axios, plain CSS
- **Backend:** Node.js, Express 5, MongoDB with Mongoose, Socket.IO
- **Security:** JWT, bcrypt, role-based access, Helmet, CORS, rate limiting
- **Testing:** Node test runner, Supertest, mongodb-memory-server
- **Hosting:** Render

## Run locally

You need a recent version of Node.js and a MongoDB database.

```bash
git clone https://github.com/sandhyacs-d/Nestly.git
cd Nestly
cd backend && npm install
cd ../frontend && npm install
```

Create `.env` in the project root:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:5173
PORT=3000
```

Create `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:3000/api
```

Start each app in its own terminal:

```bash
cd backend && npm run dev
```

```bash
cd frontend && npm run dev
```

Optional production variables: `TRUST_PROXY_HOPS` (number of proxies in front of the API) and `DEMO_EMAILS` (comma-separated accounts that cannot be changed).

## Tests

```bash
cd backend
npm test
```

## Project structure

```
backend/
  controllers/  models/  routes/  middleware/
  services/     socket/  utils/   tests/
frontend/
  src/
    app/        components/  context/  services/
    features/   (one folder per feature)
```