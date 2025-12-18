# Smart-Support-Ticket-Inbox
A lightweight support ticket management system where agents can receive, track, and update customer tickets in real-time. Built with React for the frontend and Node.js + Express for the backend, it supports optimistic UI updates, auto-refresh for collaboration, and a clean, friendly interface. For small teams to manage customer support efficiently.

Smart Support Ticket Inbox

A mini “support inbox” tool where agents can receive tickets, update statuses, and add internal notes. Built with React on the frontend and Node.js + Express on the backend with SQLite database.

Table of Contents

Features

Tech Stack

Setup Instructions

Backend API

Frontend

Optimistic Updates & Auto-Refresh

Folder Structure

Future Improvements

Features

User Authentication (JWT, hashed passwords)

Ticket CRUD: view, update status/priority, soft delete

Notes per ticket

Pagination, filtering, and search (server-side)

Auto-refresh inbox every 10 seconds

Optimistic updates with rollback

Debounced search

Subtle UI indicators for updated tickets

Tech Stack

Backend:

Node.js + Express

SQLite (database)

JWT for authentication

bcrypt for password hashing

zod for request validation

Frontend:

React.js

React Query for state management

CSS modules for styling (TicketCard.css, TicketDrawer.css, etc.)

localStorage for token storage

Setup Instructions
Backend

Navigate to backend folder:

cd backendcode


Install dependencies:

npm install


Create a .env file:

PORT=5000
JWT_SECRET=your_secret_key


Seed database (50 tickets minimum):

node src/seed.js


Start server:

npm run dev


Server runs on: http://localhost:5000

Frontend

Navigate to frontend folder:

cd frontend


Install dependencies:

npm install


Start frontend:

npm start


Open http://localhost:3000 in your browser.

Backend API
Authentication

POST /auth/register: Register a new user

POST /auth/login: Login and get JWT token

Tickets

GET /tickets: List tickets with pagination, filters, search

GET /tickets/:id: Get ticket details

PATCH /tickets/:id: Update status/priority

DELETE /tickets/:id: Soft delete ticket

Notes

GET /tickets/:id/notes: Get notes for a ticket

POST /tickets/:id/notes: Add note (authenticated users only, sanitized text)

Optional Stats (Bonus)

GET /stats:

Total tickets

Open/pending/resolved counts

High priority count

Tickets created in last 7 days

Frontend

Login/Register Pages with protected routes

Ticket Inbox Table:

Filters (status, priority)

Search bar with debounce

Pagination / load more

Ticket Detail Drawer:

View details

Change status & priority

Notes list & add note input

Optimistic UI Updates: Status/priority changes and note additions update immediately, rollback on API failure

Auto-Refresh:

Refreshes every 10s

Maintains scroll position & filters

Shows subtle “updated” indicator if server data changes

Optimistic Updates & Auto-Refresh

Optimistic updates implemented using React Query’s useMutation with onMutate and onError for rollback

Auto-refresh implemented using React Query’s refetchInterval without disrupting scroll or filters

UI avoids flicker by keeping previous data while fetching

Folder Structure

Frontend:

frontend/
 ├─ components/
 │   ├─ CreateTicketModal.js
 │   ├─ Navbar.js
 │   ├─ PrivateRoute.js
 │   ├─ TicketCard.js / TicketCard.css
 │   ├─ TicketDrawer.js / TicketDrawer.css
 ├─ pages/
 │   ├─ AddTicket.js / AddTicket.css
 │   ├─ Dashboard.js / Dashboard.css
 │   ├─ Login.js / Login.css
 │   ├─ Register.js / Register.css
 ├─ services/
 │   └─ api.js
 ├─ App.js / App.css


Backend:

backendcode/
 ├─ routes/
 │   ├─ auth.routes.js
 │   ├─ ticket.routes.js
 │   ├─ note.routes.js
 ├─ middleware/
 │   └─ auth.middleware.js
 ├─ utils/
 │   └─ sanitize.js
 ├─ db.js
 ├─ seed.js
 ├─ server.js

Future Improvements

Add WebSocket support for real-time updates

Pagination improvements (infinite scrolling)

More advanced ticket analytics dashboard

Email notifications for ticket updates

Multi-role user support (admin, agent)