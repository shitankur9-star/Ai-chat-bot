# 🤖 AI-Powered Real-Time Chatbot Application

> **Full-Stack Internship Project** built strictly following the project specification roadmap and architecture.
> Integrates **Next.js**, **Tailwind CSS**, **Node.js**, **Express.js**, **Socket.io**, and **MongoDB**, featuring live streaming AI responses, user authentication, chat history, personalization, response rating, and an admin analytics dashboard.

---

## 🌟 Key Features

### 1️⃣ User Authentication
- Complete sign-up and sign-in flow secured with **JWT (JSON Web Tokens)** and **bcryptjs** password hashing.
- Role-Based Access Control (**User** and **Admin**).
- Session persistence in local storage with automatic token verification and expiration handling.

### 2️⃣ Modern ChatGPT-Style Chat Interface
- Sleek, responsive layout designed with **Tailwind CSS** (collapsible mobile sidebar, glassmorphic elements, modern gradients).
- Full **Markdown rendering** support for AI responses using `react-markdown` and `remark-gfm` (bold text, bullet lists, blockquotes, styled HTML tables).
- Syntax-highlighted code blocks with **one-click "Copy Code"** and language indicator.

### 3️⃣ AI-Powered Responses
- Integrates with **OpenAI's GPT API** (`gpt-4o-mini` / `gpt-3.5-turbo`) with conversational context windowing.
- Includes a **Smart Local Conversational Engine Fallback**: if an OpenAI API key is not configured, the app runs smoothly in offline demo mode with zero crashes or errors!

### 4️⃣ Persistent Chat History
- Conversations and individual messages stored in **MongoDB** via **Mongoose**.
- Seamless database repository: supports live **MongoDB Atlas** or local MongoDB, plus an automatic in-memory fallback for immediate testing without local database setup.
- Conversation features: create new chats, switch between past conversations, rename chat titles, and delete chats.

### 5️⃣ Real-Time Chat via WebSockets (Socket.io)
- Live bidirectional communication over WebSockets — **no page refreshes needed**.
- **Live token-by-token streaming**: responses stream onto the screen in real-time.
- Animated typing indicator (`AI is thinking...`).
- Full REST API fallback (`/api/chat/message`) if WebSocket is disconnected.

### 6️⃣ User Personalization
- **Chatbot Customization**: rename the assistant (e.g. *Nova AI*, *Aura*, *DevBot*).
- **Communication Tone Presets**: Casual, Professional, Creative, Coding Expert, or Concise.
- **Theme Mode**: Dark Mode and Light Mode switching with system preference detection.
- **Custom System Instructions**: inject custom personality rules.
- **Rating & Feedback**: 1–5 star ratings, feedback tags (*Helpful*, *Accurate*, *Confusing*, *Incorrect*), and qualitative comments.

### 7️⃣ Admin Panel & Analytics Dashboard (`/admin`)
- Accessible to administrators for monitoring system telemetry.
- **Key Metric Cards**: Total Users, Total Conversations, Total Messages, and Average AI Satisfaction Rating.
- **System Health Diagnostics**: Database connection status, active AI provider, process uptime, and environment.
- **Feedback Audit Table**: review user ratings, tags, comments, and the associated AI response snippet.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | **Next.js 14** (React 18) | SSR, SSG, and client routing |
| **UI Styling** | **Tailwind CSS** | Sleek responsive styling & dark mode |
| **Icons** | **Lucide React** | Modern vector icon set |
| **Backend Runtime** | **Node.js** (v18+) | Server-side JavaScript runtime |
| **API Framework** | **Express.js** | Modular REST API routing and middleware |
| **Real-Time Layer** | **Socket.io** | Bidirectional WebSocket communication |
| **Database** | **MongoDB / Mongoose** | Document store for users, chats, & feedback |
| **Security** | **JWT, BCrypt, Helmet, Rate-Limit** | Authentication, password encryption, brute-force protection |
| **AI Integration** | **OpenAI API** | GPT-4o-mini conversational intelligence |

---

## 📂 Project Architecture

```
chatbot-app/
├── frontend/                     # Next.js Frontend Application
│   ├── pages/                    # Next.js Pages (Pages Router)
│   │   ├── _app.js               # Application wrapper with Auth & Theme Providers
│   │   ├── _document.js          # HTML structure & Inter font
│   │   ├── index.js              # Main Chat Interface (real-time streaming & history)
│   │   ├── login.js              # Sign in page with 1-click Demo credentials
│   │   ├── signup.js             # User registration page
│   │   ├── settings.js           # Personalization settings page
│   │   └── admin.js              # Admin analytics & telemetry dashboard
│   ├── components/               # Modular UI Components
│   │   ├── Header.js             # Top navigation & status bar
│   │   ├── Sidebar.js            # Collapsible chat history sidebar
│   │   ├── ChatArea.js           # Message list & prompt starters
│   │   ├── MessageItem.js        # Message bubble, markdown, code copy & reactions
│   │   ├── ChatInput.js          # Auto-growing input & send actions
│   │   ├── FeedbackModal.js      # Star rating and feedback modal
│   │   ├── SettingsModal.js      # Quick personality & tone modal
│   │   └── ProtectedRoute.js     # Auth & Admin route guard
│   ├── services/                 # API (Axios) & Socket.io client handlers
│   ├── styles/                   # Tailwind CSS global styles
│   └── utils/                    # Helper functions & constants
│
├── backend/                      # Node.js + Express.js Backend
│   ├── config/                   # Config and Mongoose DB connection
│   ├── controllers/              # Business logic (auth, chat, feedback, admin)
│   ├── middleware/               # Auth (JWT), rate limiting, error handler
│   ├── models/                   # Mongoose schemas (User, Conversation, Message, Feedback)
│   ├── routes/                   # Express REST endpoints
│   ├── services/                 # AI service (OpenAI + Smart engine) & Socket service
│   ├── tests/                    # Automated integration test suite
│   └── server.js                 # HTTP server + Express + Socket.io entry point
│
├── docs/                         # Documentation Assets
│   ├── API_DOCUMENTATION.md      # Full REST API endpoints & payload specifications
│   ├── ARCHITECTURE.md           # Sequence diagram & MongoDB schema diagram
│   └── POSTMAN_COLLECTION.json   # Ready-to-import Postman / Insomnia collection
├── docker-compose.yml            # Docker container orchestration
└── README.md                     # Project overview & guide
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- Optional: MongoDB running locally or MongoDB Atlas connection string (an embedded in-memory fallback will activate automatically if MongoDB is not present).

---

### Step 1: Start the Backend Server

```bash
cd backend
npm install
npm run dev
# or: node server.js
```

The backend server starts on **http://localhost:5000**.
- REST API: `http://localhost:5000/api`
- Socket.io: `ws://localhost:5000`

---

### Step 2: Start the Frontend Application

In a new terminal window:

```bash
cd frontend
npm install
npm run dev
```

Open your browser and navigate to:
```
http://localhost:3000
```

---

### Step 3: Test Accounts (Instant Demo Login)

You can sign up for a new account, or use the pre-configured demo account right on the login screen:

| Role | Email | Password | Access |
|---|---|---|---|
| **Admin** | `admin@example.com` | `admin123` | Full Access + Admin Analytics (`/admin`) |
| **New User** | *(Register in UI)* | *(Any >= 6 chars)* | Full Chat, Personalization & Rating |

---

## 🧪 Running Automated Tests

An automated test suite is included in `backend/tests/api.test.js` validating the full conversation lifecycle (Health, Register, Login, Auth Guard, Create Chat, Send Message, Chat History, Feedback Rating, and Admin Analytics):

```bash
cd backend
npm test
```

Expected output:
```
=============================================
🧪 Starting Chatbot API Automated Test Suite
=============================================
▶ Test 1: GET /api/health -> ✔ Health check passed!
▶ Test 2: POST /api/auth/register -> ✔ User registration successful! JWT token issued.
▶ Test 3: POST /api/auth/login -> ✔ Login successful! Credentials verified.
▶ Test 4: GET /api/auth/me -> ✔ Profile fetched securely with JWT.
▶ Test 5: POST /api/chat/conversations -> ✔ Conversation created.
▶ Test 6: POST /api/chat/message -> ✔ AI response generated.
▶ Test 7: GET /api/chat/conversations/:id -> ✔ Chat history retrieved.
▶ Test 8: POST /api/feedback -> ✔ 5-star feedback submitted and logged.
▶ Test 9: Admin Login & Analytics -> ✔ Admin analytics overview fetched.
=============================================
🎉 ALL 9 AUTOMATED BACKEND TESTS PASSED 100%!
=============================================
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/ai_chatbot
JWT_SECRET=your_super_secret_jwt_key
OPENAI_API_KEY=your_openai_api_key_here # (Optional: app falls back to local AI engine if empty)
OPENAI_MODEL=gpt-4o-mini
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

---

## 🐳 Running with Docker Compose

To spin up the entire application (MongoDB + Backend + Frontend) in one command:

```bash
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- MongoDB: `localhost:27017`

---

## 📅 14-Day Internship Roadmap Implementation

- **Day 1: Project Setup & Architecture**: Modular Next.js & Express monorepo created.
- **Day 2: Database Design & Backend Setup**: Mongoose schemas for User, Conversation, Message, Feedback with JWT auth.
- **Day 3: AI Integration**: OpenAI GPT integration with prompt engineering and conversational context.
- **Day 4: Frontend UI**: Tailwind CSS responsive ChatGPT layout with collapsible sidebar and dark mode.
- **Day 5: Enhancing Chat Experience**: Typing indicator, auto-scroll, markdown formatting, copy-code button.
- **Day 6: Error Handling & Optimization**: Centralized error middleware, rate limiting, and defensive validation.
- **Day 7: Testing & Refinement**: 9-step automated API test suite passing 100%.
- **Day 8: Real-Time Chat (WebSockets)**: Socket.io bidirectional connection with real-time token streaming.
- **Day 9: Personalization Features**: Custom bot name, Dark/Light theme, 5 tone presets, response rating.
- **Day 10: Security & Performance**: BCrypt password hashing, JWT Bearer tokens, Helmet headers, CORS.
- **Day 11: Admin Panel & Analytics**: Live dashboard with metrics, system diagnostics, and feedback logs.
- **Day 12: Cross-Browser & Responsiveness**: Mobile drawer, tablet grid, and desktop multi-pane views.
- **Day 13: Deployment Readiness**: Dockerfile, docker-compose.yml, and environment templates.
- **Day 14: Documentation**: Full API documentation, architecture diagrams, and Postman collection.

---

## 🔮 Future Enhancements
- 🌐 **Multilingual Support**: Real-time language translation for international queries.
- 🎙️ **Voice Interaction**: Speech-to-Text (STT) input and Text-to-Speech (TTS) audio playback.
- 📅 **Calendar & Tool Integration**: Function calling to query Google Calendar and search tools.
- 🧠 **Custom Fine-Tuning**: Support for Retrieval Augmented Generation (RAG) on custom PDF documents.

---

## 📄 License
This project is developed as an Internship Capstone Project and is licensed under the MIT License.
