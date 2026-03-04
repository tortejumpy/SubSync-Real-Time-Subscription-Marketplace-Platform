# SubSync – Real-Time Subscription Marketplace Platform

> A real-time marketplace where users can **discover, share, and manage digital subscriptions collaboratively**.

---

## 🚀 Features

| Feature | Description |
|---|---|
| **User Authentication** | JWT-based register/login/logout with bcrypt |
| **Subscription Marketplace** | Create, browse, filter, join listings |
| **Real-Time Chat** | Per-subscription Socket.io chat rooms |
| **Live Notifications** | Join/fill/chat events via WebSockets |
| **User Dashboard** | Spending stats, owned & joined plans |
| **Profile Management** | Edit name, bio; view subscription history |

---

## 🛠 Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Real-Time:** Socket.io
- **Auth:** JWT + bcrypt
- **Frontend:** HTML5 + CSS3 + Vanilla JavaScript

---

## 📁 Project Structure

```
subsync-main/
├── server/
│   ├── config/
│   │   └── database.js        # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Register, Login, Me
│   │   ├── subscriptionController.js
│   │   └── userController.js  # Profile, Dashboard
│   ├── middleware/
│   │   └── auth.js            # JWT protect middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Subscription.js
│   │   └── Chat.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── subscriptions.js
│   │   └── users.js
│   ├── sockets/
│   │   └── socketHandler.js   # Socket.io events
│   └── server.js              # Express entry point
├── client/
│   ├── css/
│   │   ├── main.css           # Global design system
│   │   ├── auth.css
│   │   ├── dashboard.css
│   │   ├── marketplace.css
│   │   └── chat.css
│   ├── js/
│   │   ├── api.js             # fetch wrapper
│   │   ├── auth.js            # Auth utilities
│   │   ├── socket.js          # Socket.io wrapper
│   │   ├── notifications.js   # Toast system
│   │   └── pages/
│   │       ├── marketplace.js
│   │       ├── dashboard.js
│   │       ├── chat.js
│   │       ├── subscription-detail.js
│   │       └── profile.js
│   └── pages/
│       ├── index.html         # Landing page
│       ├── login.html
│       ├── register.html
│       ├── marketplace.html
│       ├── subscription-detail.html
│       ├── chat.html
│       ├── dashboard.html
│       └── profile.html
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) (local or [Atlas](https://www.mongodb.com/atlas))

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/subsync.git
cd subsync-main
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Edit `.env` at the project root:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/subsync
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```
> For **MongoDB Atlas**, replace `MONGODB_URI` with your Atlas connection string.

### 4. Start the Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

### 5. Open the App
Navigate to **http://localhost:5000/pages/index.html**

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a new user | ❌ |
| POST | `/api/auth/login` | Login and get JWT | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Subscriptions
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/subscriptions` | List all subscriptions | ❌ |
| GET | `/api/subscriptions/:id` | Get single subscription | ❌ |
| POST | `/api/subscriptions` | Create subscription | ✅ |
| PUT | `/api/subscriptions/:id` | Update subscription | ✅ Owner |
| DELETE | `/api/subscriptions/:id` | Delete subscription | ✅ Owner |
| POST | `/api/subscriptions/join/:id` | Join subscription | ✅ |
| GET | `/api/subscriptions/:id/messages` | Get chat history | ✅ |

### Users
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/profile` | Get full profile | ✅ |
| PUT | `/api/users/profile` | Update profile | ✅ |
| GET | `/api/users/dashboard` | Dashboard stats | ✅ |

### Query Parameters for GET /api/subscriptions
- `search` – search by service name
- `category` – filter by category (Streaming, Music, etc.)
- `planType` – filter by plan (Basic, Premium, etc.)

---

## ⚡ WebSocket Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `joinRoom` | Client → Server | `{ subscriptionId }` |
| `sendMessage` | Client → Server | `{ subscriptionId, message }` |
| `receiveMessage` | Server → Client | `{ sender, message, timestamp }` |
| `userConnected` | Server → Client | `{ userId, name, activeUsers }` |
| `userDisconnected` | Server → Client | `{ userId, name, activeUsers }` |
| `activeUsers` | Server → Client | `{ activeUsers }` |
| `notification` | Server → Client | `{ type, from, message }` |
| `watchNotifications` | Client → Server | `{ subscriptionId }` |
| `leaveRoom` | Client → Server | `{ subscriptionId }` |

> **Auth:** Socket.io connections require a valid JWT token passed in `{ auth: { token } }`.

---

## 🎨 Design System

- **Primary:** `#6C63FF` (Purple)
- **Secondary:** `#4A47A3`
- **Accent:** `#00C9A7` (Teal)
- **Background:** `#F7F9FC`
- **Style:** Glassmorphism + gradient backgrounds + smooth animations

---

## 🔐 Security

- Passwords hashed with **bcrypt** (12 rounds)
- Routes protected via **JWT middleware**
- Input validation on all API endpoints
- CORS configured for cross-origin requests

---

## 🚀 Future Improvements

- [ ] Payment integration (Stripe)
- [ ] Email notifications (Nodemailer)
- [ ] Subscription auto-renewal reminders
- [ ] Admin moderation panel
- [ ] Rating & review system
- [ ] Mobile app (React Native)
- [ ] OAuth login (Google, GitHub)

---

## 📸 Pages

| Page | URL |
|------|-----|
| Landing | `/pages/index.html` |
| Login | `/pages/login.html` |
| Register | `/pages/register.html` |
| Marketplace | `/pages/marketplace.html` |
| Subscription Detail | `/pages/subscription-detail.html?id=<id>` |
| Chat | `/pages/chat.html?id=<id>` |
| Dashboard | `/pages/dashboard.html` |
| Profile | `/pages/profile.html` |

---

Made with ❤️ using Node.js, Express, MongoDB, Socket.io & Vanilla JS
