# 🌾 GramLink

> **GramLink** is a village-level platform where farmers can share, rent, and book local resources — tractors, water tankers, labour, and equipment. A simple, offline-first resource-sharing solution for rural communities.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)
![Express](https://img.shields.io/badge/Express-4.x-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
![PWA](https://img.shields.io/badge/PWA-Offline--Ready-orange)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 📖 Overview

GramLink enables farmers with idle resources (tractors, tankers, labour, equipment) to rent them out to other farmers, while those in need can easily book resources from nearby villages.

The platform is **offline-first** — bookings are saved even without internet and automatically sync once the connection is restored.


## ❗ The Problem

In rural India, most farmers are small or marginal landholders and cannot afford to buy expensive machinery like tractors, harvesters, or sprayers. Small and marginal holdings make up about 86% of India's operational holdings, making individual machine ownership impractical for most farmers.

Farmers who do own equipment often keep it idle for much of the year, while nearby farmers struggle to find machinery when they need it most — especially during peak sowing and harvesting seasons. Studies show that machine availability at the right time is one of the biggest pain points for farmers, and village-level gaps in equipment force farmers to rent from outside their village at higher rates.

Existing solutions have gaps too:

- **Custom Hiring Centres (CHCs)** and Farm Machinery Banks exist, but their benefits have not reached the village and panchayat level effectively.
- Most rentals still happen **informally** — through neighbours or local traders — with no reliable way to check availability, compare prices, or book in advance.
- Rural areas often face **poor internet connectivity**, so app-based solutions that require a constant connection fail in real village conditions. 

In short: **farmers with resources can't easily reach farmers who need them, and farmers who need resources can't reliably find, verify, or book them — especially offline.**

## 💡 Our Solution

GramLink solves this by creating a **simple, village-first digital marketplace** that connects resource owners with farmers who need them — designed to work even with weak internet.

| Problem | How GramLink Solves It |
|---|---|
| Farmers can't find nearby equipment when needed | Farmers search resources by village and type, and see real-time availability |
| Providers' idle equipment stays unused | Providers list tractors, tankers, labour, and equipment in minutes and receive booking requests directly |
| Bookings made for days when the resource isn't available | **Availability Calendar** — providers set their available days; the system blocks bookings on unavailable days with double validation (frontend + backend) |
| Past bookings block the resource even after the date passes | **Auto-Expire** — once a booking date passes, the booking is automatically marked complete and the resource becomes free again |
| No trust between strangers | Ratings and reviews after completed bookings build provider reputation |
| Poor internet in villages | **Offline-First PWA** — bookings made offline are saved locally and auto-sync when connectivity returns |
| No visibility into village-level supply gaps | **Village Insights** dashboard shows booking demand, resource supply, and shortage alerts so communities can see what resources are missing |

### How It Works

```text
Provider lists a tractor and sets available days (e.g., Mon–Sat)
        ↓
Farmer searches by village and finds the tractor
        ↓
Farmer selects an available date and sends a booking request
        ↓
Provider accepts or rejects → farmer gets notified
        ↓
After completion, farmer rates the provider
        ↓
Past bookings auto-expire, keeping the resource available for others
```

By digitising the informal rental network that already exists between farmers, GramLink makes it **visible, reliable, and accessible** — without requiring expensive machinery ownership or constant internet connectivity.


## ✨ Features

- 🔐 **User Authentication** — Secure JWT-based login/register (farmer & provider roles)
- 🚜 **Resource Listings** — Add and manage tractors, tankers, vehicles, labour, and equipment
- 📅 **Availability Calendar** — Providers set their available days; farmers can't book on unavailable days
- ⏰ **Smart Booking Validation** — Double validation on both frontend and backend (available-day check)
- 🔄 **Auto-Expire Bookings** — Past bookings are automatically marked complete, freeing the resource
- 🔔 **In-App Notifications** — Alerts for booking requests, status updates, and cancellations
- ⭐ **Ratings & Reviews** — Rate providers after completed bookings
- 📊 **Village Insights** — Panchayat-level analytics: booking demand, resource supply, and shortage alerts
- 📶 **Offline-First PWA** — Save bookings offline and auto-sync when back online
- 📱 **Responsive Design** — Smooth experience on both mobile and desktop

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript, PWA (Service Worker) |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Authentication** | JWT (JSON Web Tokens) |
| **Charts** | Chart.js |
| **Deployment** | Render (backend) + Vercel (frontend) |


## 🏗️ Architecture

GramLink follows a simple client-server architecture with an offline-first PWA frontend, a REST API backend, and MongoDB Atlas as the database.

<div align="center">
  
```text
┌──────────────────────┐            ┌──────────────────────┐
│   Frontend (PWA)     │            │   Backend (Render)   │
│                      │            │                      │
│  HTML / CSS / JS     │   HTTPS    │   Express REST API   │
│  Service Worker      │ ─────────> │   JWT Middleware     │
│  IndexedDB           │            │                      │
└──────────┬───────────┘            └──────────┬───────────┘
           │                                   │
           │ offline:                          │
           │ save locally                      │
           ▼                                   ▼
┌──────────────────────┐            ┌──────────────────────┐
│   Local Storage      │  auto-sync │   MongoDB Atlas      │
│   (IndexedDB)        │ ─────────> │   (Database)         │
└──────────────────────┘            └──────────────────────┘
```
</div>

### Request Flow

1. The user sends a request from the browser (login, search, booking).
2. If online, the request goes to the Express API.
3. The JWT middleware verifies the request.
4. The API reads/writes data from MongoDB Atlas.
5. If offline, the booking is saved in IndexedDB (local storage).
6. When the internet comes back, pending bookings are automatically synced.



## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [MongoDB Atlas](https://www.mongodb.com/atlas) account (free tier)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR-USERNAME/gram-link.git
   cd gram-link
   ```

2. **Backend setup**
   ```bash
   cd backend
   npm install
   ```

3. **Environment variables**
   
   Create a `.env` file in the `backend/` folder:
   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_secret_key
   PORT=5000
   ```

4. **Start the backend**
   ```bash
   npm start
   ```
   The server will run at: `http://localhost:5000`

5. **Open the frontend**
   
   Open `frontend/index.html` in your browser (or use the Live Server extension).

## 📁 Project Structure

```text
gram-link/
├── backend/
│   ├── server.js           # Express app entry point
│   ├── config/
│   │   └── db.js           # MongoDB connection
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   └── middleware/         # Auth middleware
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── manifest.json       # PWA manifest
│   ├── sw.js               # Service worker
│   └── js/                 # Frontend logic
└── .gitignore
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Log in a user |
| `GET` | `/api/resources` | Get all resources (with filters) |
| `POST` | `/api/resources` | Add a new resource (auth) |
| `PUT` | `/api/resources/:id` | Update a resource (auth) |
| `POST` | `/api/bookings` | Create a booking request (auth) |
| `GET` | `/api/bookings/my-bookings` | Get my bookings (auth) |
| `PATCH` | `/api/bookings/:id/status` | Provider updates booking status (auth) |
| `GET` | `/api/notifications` | Get notifications (auth) |
| `GET` | `/api/analytics` | Village insights (auth) |

## 🗺️ Roadmap

- [x] Resource availability calendar
- [x] Auto-expire past bookings
- [x] Village analytics dashboard
- [x] Offline booking sync
- [x] Push notifications
- [ ] Time slots (custom time per day)
- [ ] Calendar view (visual month picker)
- [ ] Payment integration

## 🤝 Contributing

1. Fork the project
2. Create your branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See the [LICENSE](LICENSE) file for details.


## 👤 Author

**Madhavi Solanki** — [GitHub](https://github.com/madhavisolanki-ui)

---

<div align="center">
  <b>🌾 GramLink — Connecting Villages, Empowering Farmers</b>
</div>
