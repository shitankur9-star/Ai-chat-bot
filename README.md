# AI Chat Bot

A modern, full-stack AI-powered chatbot platform built with Next.js, Express, MongoDB, and OpenAI. Features real-time streaming responses, conversation history, user authentication, and a beautiful responsive UI.

## 🚀 Features

### Core Features
- **Real-time AI Chat** - Streaming responses powered by OpenAI GPT models
- **Conversation Management** - Create, rename, delete, and search conversations
- **User Authentication** - Secure JWT-based auth with registration, login, and password management
- **Message Feedback** - Thumbs up/down ratings for AI responses
- **Regenerate Responses** - Get alternative answers instantly
- **Stop Generation** - Halt AI response mid-stream

### UI/UX
- **Dark/Light/System Themes** - With persistence and system preference detection
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Collapsible Sidebar** - Conversation history with search and date grouping
- **Markdown Support** - Syntax highlighting for code blocks
- **Typing Indicators** - Visual feedback during AI generation
- **Toast Notifications** - User-friendly feedback messages

### Technical
- **Socket.IO Real-time** - WebSocket communication for streaming
- **MongoDB Atlas** - Cloud database with proper indexing
- **Rate Limiting** - API protection against abuse
- **Security Headers** - Helmet.js for HTTP security
- **Input Validation** - Comprehensive server-side validation
- **Error Handling** - Centralized error management

### Admin Dashboard
- **Analytics Overview** - Users, conversations, messages, feedback stats
- **Daily Charts** - User registrations and conversations over 7 days
- **Feedback Distribution** - Positive/negative response ratios

## 🛠 Tech Stack

### Frontend
- **Next.js 14** (App Router, TypeScript)
- **React 18** with Hooks
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons
- **Zustand** for state management
- **Socket.IO Client** for real-time
- **React Markdown** with GFM and syntax highlighting
- **React Hot Toast** for notifications
- **Axios** for HTTP requests

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Socket.IO** for WebSocket communication
- **JWT** for authentication
- **bcryptjs** for password hashing
- **OpenAI SDK** for AI integration
- **Helmet** for security headers
- **express-rate-limit** for rate limiting
- **express-validator** for input validation

## 📁 Project Structure

```
AI-CHAT-BOT/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── chat/           # Chat pages
│   │   │   ├── login/          # Login page
│   │   │   ├── register/       # Registration page
│   │   │   ├── settings/       # Settings page
│   │   │   ├── admin/          # Admin dashboard
│   │   │   ├── layout.tsx      # Root layout
│   │   │   ├── page.tsx        # Landing page
│   │   │   ├── providers.tsx   # Context providers
│   │   │   └── globals.css     # Global styles
│   │   ├── components/
│   │   │   ├── layout/         # Sidebar, Header, MainLayout
│   │   │   ├── chat/           # Message, MessageComposer, ChatArea
│   │   │   ├── ui/             # Button, Input, Card
│   │   │   ├── auth/           # Auth components
│   │   │   └── settings/       # Settings components
│   │   ├── context/
│   │   │   ├── AuthContext.tsx # Authentication state
│   │   │   └── ChatContext.tsx # Chat state
│   │   ├── hooks/
│   │   │   └── useSocket.ts    # Socket.IO hook
│   │   ├── services/
│   │   │   └── api.ts          # Axios instance & API calls
│   │   ├── lib/
│   │   │   └── utils.ts        # Utility functions
│   │   └── types/
│   │       └── index.ts        # TypeScript types
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.mjs
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   └── .env.example
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── index.js        # Configuration
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── conversationController.js
│   │   │   └── messageController.js
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT authentication
│   │   │   ├── validation.js   # Input validation
│   │   │   └── errorHandler.js # Error handling
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Conversation.js
│   │   │   ├── Message.js
│   │   │   └── Feedback.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── conversationRoutes.js
│   │   │   ├── messageRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── services/
│   │   │   └── aiService.js    # OpenAI integration
│   │   ├── sockets/
│   │   │   └── chatSocket.js   # Socket.IO handlers
│   │   └── server.js           # Entry point
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

## ⚙️ Prerequisites

- **Node.js** 18+ 
- **MongoDB Atlas** account (or local MongoDB)
- **OpenAI API** key
- **Git**

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd AI-CHAT-BOT
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
# Required: MONGODB_URI, JWT_SECRET, OPENAI_API_KEY
```

**Backend `.env` configuration:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-chat-bot?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-your-openai-api-key
CLIENT_URL=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local
```

**Frontend `.env.local` configuration:**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 🏃 Running Locally

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:3000
```

### Production Build

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

## 🔑 API Keys Setup

### MongoDB Atlas
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster (free tier available)
3. Create a database user with read/write permissions
4. Whitelist your IP address (or use 0.0.0.0/0 for all)
5. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`

### OpenAI API
1. Create account at [OpenAI Platform](https://platform.openai.com)
2. Generate API key from API Keys section
3. Add billing information for usage
4. Key format: `sk-...`

## 📚 API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user |
| PATCH | `/api/auth/profile` | Update profile |
| PATCH | `/api/auth/password` | Change password |

### Conversations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/conversations` | Create conversation |
| GET | `/api/conversations` | List conversations (paginated) |
| GET | `/api/conversations/:id` | Get conversation |
| PATCH | `/api/conversations/:id` | Update conversation |
| DELETE | `/api/conversations/:id` | Delete conversation |
| DELETE | `/api/conversations` | Delete all conversations |
| GET | `/api/conversations/search` | Search conversations |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/conversations/:id/messages` | Send message |
| GET | `/api/conversations/:id/messages` | Get messages (paginated) |
| POST | `/api/messages/:id/regenerate` | Regenerate response |
| POST | `/api/messages/:id/feedback` | Add feedback |
| POST | `/api/messages/:id/stop` | Stop generation |

### Admin (Requires Admin Role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/analytics` | Get analytics |
| GET | `/api/admin/users` | List users |

## 🌐 Deployment

### Backend (Render)
1. Create new Web Service on Render
2. Connect GitHub repository
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add environment variables from `.env`
6. Set `NODE_ENV=production`

### Frontend (Vercel)
1. Import project on Vercel
2. Set root directory to `frontend`
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL` = Your Render backend URL + `/api`
   - `NEXT_PUBLIC_SOCKET_URL` = Your Render backend URL
4. Deploy

### Database (MongoDB Atlas)
- Already configured via connection string
- Ensure IP whitelist includes Render/Vercel IPs (or use 0.0.0.0/0)

### CORS Configuration
Update backend `CLIENT_URL` to your Vercel deployment URL:
```env
CLIENT_URL=https://your-app.vercel.app
```

## 🧪 Testing

### Manual Testing Checklist

**Authentication:**
- [ ] Register new account
- [ ] Reject duplicate email
- [ ] Login with correct credentials
- [ ] Reject incorrect credentials
- [ ] Protected routes redirect to login
- [ ] Logout clears session

**Chat:**
- [ ] Start new conversation
- [ ] Send message
- [ ] Receive streaming AI response
- [ ] Stop generation mid-stream
- [ ] Regenerate response
- [ ] Continue existing conversation
- [ ] Messages persist after reload

**Database:**
- [ ] Users created in MongoDB
- [ ] Conversations saved with ownership
- [ ] Messages linked to conversations
- [ ] Users only see own data
- [ ] Deletion cascades properly

**UI:**
- [ ] Desktop responsive (1024px+)
- [ ] Tablet responsive (768px-1024px)
- [ ] Mobile responsive (<768px)
- [ ] Dark/Light/System themes work
- [ ] Loading states display
- [ ] Error states handled
- [ ] Empty states shown

## 🔒 Security Considerations

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens with 7-day expiry
- HTTP-only cookies for token storage
- Rate limiting on all API endpoints
- Helmet.js security headers
- CORS restricted to frontend domain
- Input validation on all endpoints
- MongoDB query injection prevention
- No secrets in frontend code
- Environment variables for all credentials

## 🚧 Future Enhancements

See [ROADMAP.md](ROADMAP.md) for planned features:
- Voice input/output
- File upload and analysis
- Multiple AI model providers
- Custom AI assistants
- Conversation export
- Team workspaces
- Plugin system

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [OpenAI](https://openai.com) for GPT models
- [Next.js](https://nextjs.org) team
- [Tailwind CSS](https://tailwindcss.com) team
- [MongoDB](https://mongodb.com) for Atlas
- [Vercel](https://vercel.com) for hosting
- [Render](https://render.com) for backend hosting

---

**Built with ❤️ for developers who want a production-ready AI chat platform.**