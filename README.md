# 🌾 GramLink
### Village-First Resource Sharing. Built for Unreliable Connectivity.

An offline-first platform that connects farmers with nearby tractors, water tankers, agricultural equipment, transport, and labour services.

Farmers can discover resources and request bookings, while providers manage listings, availability, and booking decisions—all through a responsive web interface.

![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-REST_API-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Offline_Support-5A0FC8)
![License](https://img.shields.io/badge/License-MIT-yellow)

[Overview](#overview) · [Features](#features) · [Architecture](#architecture) · [Local Setup](#local-setup) · [API](#api-reference) · [Roadmap](#roadmap)

---

## Overview

Agricultural resources may be available within a village but difficult to discover outside existing personal networks. Providers need a way to reach nearby farmers, while farmers need visibility into availability and a reliable way to request resources.

GramLink brings these workflows into one platform:

- Discover resources by village and category.
- Publish listings and define available days.
- Request, accept, reject, and track bookings.
- Preserve pending booking requests during connectivity interruptions.
- View village-level resource demand and supply insights.

### Project Highlights

| Focus | Implementation |
|---|---|
| Rural connectivity | Service-worker caching and IndexedDB-based pending booking storage |
| Booking correctness | Available-day validation on both frontend and backend |
| Local discovery | Village and resource-type filtering |
| Provider workflows | Listing management, availability settings, and booking decisions |
| Community insights | Demand, supply, and shortage visualisations |
| Lightweight frontend | HTML, CSS, and vanilla JavaScript |

## The Problem

Resource sharing often depends on informal conversations and local contacts. This creates several challenges:

- Farmers may not know which resources are available nearby.
- Providers may struggle to reach people outside their immediate network.
- Booking requests may be made for unavailable dates.
- Users may lose progress when connectivity is interrupted.
- Communities may lack a consolidated view of resource shortages.

GramLink focuses on improving local coordination rather than requiring every farmer to own expensive equipment.

## Features

### Resource Discovery and Listings

- Browse tractors, tankers, transport, equipment, and labour services.
- Filter resources by village and type.
- View listing details and availability when online.
- Create and manage provider listings.

### Availability-Aware Bookings

- Providers define available days.
- Frontend checks guide date selection.
- Backend validation checks submitted booking dates.
- Providers accept or reject booking requests.
- Farmers track booking status and cancellations.
- Past bookings are updated according to the application's date-based rules.

### Offline Booking Support

- Service workers cache application assets.
- IndexedDB stores booking requests created offline.
- Pending requests are submitted when connectivity returns.
- The backend validates synchronized requests before saving them.

> An offline request is not a confirmed booking. Availability and authentication must be validated when the request reaches the server.

### Accounts and Community Feedback

- Registration and JWT-based login.
- Farmer and provider roles.
- Protected resource and booking operations.
- In-app booking notifications.
- Ratings and reviews after completed bookings.

### Village Insights

- Booking-demand summaries.
- Resource-supply summaries.
- Shortage indicators.
- Chart.js-based visualisations.

### Responsive Interface

- Mobile and desktop layouts.
- Browser-based resource discovery and booking management.

## User Journey

```text
Provider lists a resource and defines available days
                         ↓
Farmer searches by village and resource type
                         ↓
Farmer selects a date and requests a booking
                         ↓
Backend validates authentication and booking details
                         ↓
Provider accepts or rejects the request
                         ↓
Farmer tracks the status through in-app notifications
                         ↓
After completion, the farmer can submit a review
```

## Architecture

GramLink follows a client-server architecture with browser-side offline storage, an Express REST API, and MongoDB Atlas.

Offline requests always synchronize through the backend API. The browser does not write directly to MongoDB.

<div align="center">

```text
┌────────────────────────────────────────┐
│             Frontend PWA               │
│                                        │
│          HTML / CSS / JavaScript       │
│                                        │
│  Service Worker ──► Cached Assets       │
│  IndexedDB ──────► Pending Requests     │
└───────────────────┬────────────────────┘
                    │
                    │ API requests
                    │ Online operations / offline sync
                    ▼
┌────────────────────────────────────────┐
│            Express REST API            │
│                                        │
│           JWT Authentication           │
│           Request Validation           │
│           Booking Business Rules       │
└───────────────────┬────────────────────┘
                    │
                    │ Mongoose
                    ▼
┌────────────────────────────────────────┐
│             MongoDB Atlas              │
│                                        │
│       Application Data Persistence     │
└────────────────────────────────────────┘
```

</div>

### Online Request Flow

1. The frontend sends a request to the Express API.
2. Protected routes verify the user's JWT.
3. The backend validates the request and applies business rules.
4. Mongoose reads or writes data in MongoDB Atlas.
5. The frontend displays the result.

### Offline Booking Flow

1. A booking request is created without connectivity.
2. The request is stored in IndexedDB as pending.
3. Connectivity returns and synchronization is attempted.
4. The backend validates authentication and current booking conditions.
5. The frontend updates the local request state based on the response.

## Engineering Decisions

| Decision | Purpose |
|---|---|
| Vanilla JavaScript frontend | Keep the interface framework-free and browser-based |
| Service-worker asset caching | Support access to cached application assets during connectivity interruptions |
| IndexedDB for pending requests | Persist structured booking data locally |
| Backend booking validation | Validate requests independently of frontend checks |
| API-mediated synchronization | Apply authentication and business rules to offline submissions |
| Separate browser and server storage | Distinguish locally pending requests from server-persisted bookings |

## Offline Capabilities and Boundaries

Offline-first does not mean every operation works without internet.

| Capability | Behaviour |
|---|---|
| Load previously cached application assets | Available when the required assets have been cached |
| Create an offline booking request | Stored locally in IndexedDB |
| Submit a pending request | Requires connectivity and valid authentication |
| View up-to-date resource availability | Requires current server data |
| Receive provider decisions | Requires a server connection |
| Register or log in | Requires connectivity |
| View current village analytics | Requires current server data |

### Important Limitations

- Resource availability can change while a user is offline.
- Offline requests remain pending until processed by the backend.
- An expired session may require login before synchronization can succeed.
- Clearing browser site data may remove unsynchronized requests.
- In-app notifications are not browser push notifications.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Data Modelling | Mongoose |
| Authentication | JSON Web Tokens |
| Offline Support | Service Worker, Cache API, IndexedDB |
| Visualisation | Chart.js |
| Deployment Targets | Vercel frontend, Render backend |

## Local Setup

### Prerequisites

- Node.js and npm compatible with the backend dependencies.
- MongoDB Atlas database and connection string.
- Git.
- A local HTTP server such as VS Code Live Server.

### 1. Clone the Repository

Replace `<REPOSITORY_URL>` with the actual repository clone URL.

```bash
git clone <REPOSITORY_URL> gram-link
cd gram-link
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Set Environment Variables

Create `backend/.env`:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=replace_with_a_strong_random_secret
PORT=5000
```

The variable names must match the backend configuration.

Do not commit database credentials, JWT secrets, or real `.env` files.

### 4. Start the API

From `backend/`:

```bash
npm start
```

Default local API address:

```text
http://localhost:5000
```

### 5. Configure and Serve the Frontend

Ensure the frontend API configuration points to:

```text
http://localhost:5000
```

Serve the repository root using Live Server or another local HTTP server.

Example:

```text
http://localhost:5500/frontend/index.html
```

If your server uses `frontend/` as its root directory, open:

```text
http://localhost:5500/index.html
```

Keep the hostname consistent during authentication testing. Avoid switching between `localhost` and `127.0.0.1`.

### 6. Try the Main Workflow

1. Create a provider account.
2. Add a resource and configure its available days.
3. Sign in with a farmer account.
4. Find the resource and request an available date.
5. Use the provider account to accept or reject the request.
6. Check the farmer's booking status and notifications.

## Testing Offline Behaviour

1. Start the frontend and backend.
2. Visit the application online so assets can be cached.
3. Sign in and open the relevant booking interface.
4. Use browser DevTools to simulate an offline connection.
5. Create a booking request.
6. Inspect IndexedDB to confirm the pending request was saved.
7. Restore connectivity.
8. Verify that synchronization reaches the API.
9. Confirm the resulting booking and local request state.

Additional cases to verify:

- An expired login session during synchronization.
- A resource that becomes unavailable before synchronization.
- Repeated reconnections without duplicate booking creation.
- Failed requests remaining recoverable rather than being silently discarded.

These are verification scenarios, not a claim of automated test coverage.

## Project Structure

```text
gram-link/
├── backend/
│   ├── server.js           # Express application
│   ├── config/
│   │   └── db.js           # Database connection
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   ├── middleware/         # Authentication middleware
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── manifest.json       # PWA manifest
│   ├── sw.js               # Service worker
│   └── js/
│       └── offlineDb.js    # IndexedDB utilities
├── .gitignore
├── LICENSE
└── README.md
```

Simplified structure; additional pages and scripts implement individual workflows.

## API Reference

All paths are relative to the backend base URL.

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Authenticate a user |

### Resources

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/resources` | Browse and filter resources |
| `POST` | `/api/resources` | Create a resource listing |
| `PUT` | `/api/resources/:id` | Update a resource listing |

### Bookings

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/bookings` | Submit a booking request |
| `GET` | `/api/bookings/my-bookings` | Retrieve the user's bookings |
| `PATCH` | `/api/bookings/:id/status` | Update booking status |

### Notifications and Insights

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/notifications` | Retrieve user notifications |
| `GET` | `/api/analytics` | Retrieve village insights |

Protected operations require authentication and the role or ownership permissions enforced by the backend.

## Deployment

The frontend and backend can be deployed separately.

| Component | Target |
|---|---|
| Static frontend | Vercel |
| Express API | Render |
| Database | MongoDB Atlas |

Before deployment:

- Configure backend environment variables.
- Point frontend requests to the deployed API.
- Configure permitted frontend origins.
- Verify authentication across the deployed frontend and backend.
- Verify service-worker scope, manifest paths, and cached asset URLs.
- Test booking synchronization on the deployed application.

## Roadmap

- [ ] Custom booking time slots
- [ ] Visual month-picker calendar
- [ ] Browser push notifications
- [ ] Payment integration

## Contributing

Contributions, bug reports, and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature
   ```

3. Implement and test your changes.
4. Commit your work:

   ```bash
   git commit -m "feat: describe your change"
   ```

5. Push the branch:

   ```bash
   git push origin feature/your-feature
   ```

6. Open a pull request explaining the change and how it was tested.

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.

---

<div align="center">

  <h3>🌾 Connecting Villages, Empowering Farmers</h3>

  <p>Built with purpose by <a href="https://github.com/madhavisolanki-ui">Madhavi Solanki</a></p>

  <p>Making local resources easier to discover, share, and access—even when connectivity is limited.</p>

  <p>⭐ If you find GramLink useful, consider giving this repository a star.</p>

</div>
