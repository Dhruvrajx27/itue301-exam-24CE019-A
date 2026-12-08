# SwiftParcel - Parcel Management System

## Student Details
- Name: Dhruvrajsinh Nirmalsinh Chudasama
- Roll Number: 24CE019
- Subject: Advanced Web Development Frameworks
- Practical Exam: Set A

## Project Overview

SwiftParcel is a full-stack parcel management application
that allows customers to book, view, filter and cancel
parcels. Agents can update parcel status and manage hubs
through protected REST APIs.

## Technology Stack

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT, bcrypt
- Caching: Node-Cache
- Asynchronous Processing: Node.js EventEmitter

## Installation and Execution

### Backend

```bash
cd backend
npm install
node seed.js
node server.js
```

Backend runs at http://localhost:5000.

Create a backend .env file with:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_secret_key
```

Ensure MongoDB is running before executing the seed
script and starting the server.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Create a frontend .env file with:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Frontend runs at http://localhost:5173.

## REST API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/v1/auth/register | Public |
| POST | /api/v1/auth/login | Public |
| GET | /api/v1/hubs | Public |
| PATCH | /api/v1/hubs/:id | Agent |
| POST | /api/v1/parcels | Customer |
| GET | /api/v1/parcels/my | Customer |
| PATCH | /api/v1/parcels/:id/cancel | Customer |
| PATCH | /api/v1/parcels/:id/status | Agent |

Parcel update endpoints use the tracking ID.

## Richardson Maturity Model

The API follows Richardson Maturity Model Level 2.

It uses resource-oriented URLs, HTTP methods such as
GET, POST and PATCH, and appropriate HTTP status codes.

Level 3 is not implemented because the API does not
provide HATEOAS links.

## Authentication and Authorization

JWT is used for authentication. Passwords are hashed
using bcrypt. Protected routes verify the JWT and
role-based middleware restricts customer and agent
operations.

## Parcel Status Lifecycle

booked -> in-transit -> out-for-delivery -> delivered

Customers can cancel their own parcels only when
the parcel status is booked.

## Charge Calculation

Standard charge = 50 + (20 * weightKg)

Express charge = Standard charge * 1.5

The final charge is calculated and rounded on the server.

## Lazy Loading and Bundle Analysis

React.lazy and Suspense are used to load the AgentPanel
only when required.

| Metric | Before | After |
|---|---:|---:|
| Main JS Bundle | 324.59 kB | 326.09 kB |
| Gzip Main Bundle | 105.51 kB | 106.17 kB |
| Separate AgentPanel Chunk | None | 0.46 kB |

A separate AgentPanel chunk is generated successfully.
The main bundle increased slightly because of lazy-loading
overhead and the small size of the AgentPanel component.

## Cache Implementation

Node-Cache stores hub data with a TTL of 60 seconds.

- X-Cache: MISS indicates a database fetch.
- X-Cache: HIT indicates a cached response.
- Updating a hub invalidates the cached hub data.

### Cache Performance

| Trial | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | Pending | Pending |
| 2 | Pending | Pending |
| 3 | Pending | Pending |
| Average | Pending | Pending |

## EventEmitter Implementation

After successful parcel creation, a parcel-booked event
is emitted. An asynchronous listener simulates sending
a notification with a two-second delay.

Observed parcel booking API duration: 31 ms.
Observed notification duration: 2015 ms.

The API returns without waiting for the notification
process to complete.

## Scaling Considerations

- In-memory cache is not shared across server instances.
- Redis can provide centralized distributed caching.
- EventEmitter events are limited to a single process.
- RabbitMQ can provide durable asynchronous messaging.
- Stateless JWT authentication supports horizontal scaling.

## Conclusion

SwiftParcel demonstrates REST API development,
authentication, role-based authorization, MongoDB,
React components, lazy loading, caching and
asynchronous event-driven processing.