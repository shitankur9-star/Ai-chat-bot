# 📖 API Documentation

This backend exposes REST API endpoints for authentication, conversation lifecycle management, messaging, rating/feedback, and administrator telemetry, alongside real-time WebSocket events powered by Socket.io.

---

## 🔐 Base URL
```
http://localhost:5000/api
```

---

## 1. Authentication Endpoints

### 1.1 Register User
- **Method:** `POST`
- **Route:** `/auth/register`
- **Access:** Public
- **Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123!"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Account created successfully!",
  "token": "eyJhbGciOiJIUzI1Ni...",
  "user": {
    "id": "65b...",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user",
    "avatar": "https://api.dicebear.com/7.x/bottts/svg?seed=Jane%20Doe",
    "preferences": {
      "botName": "Nova AI",
      "theme": "dark",
      "tone": "casual",
      "customPrompt": ""
    }
  }
}
```

### 1.2 User Login
- **Method:** `POST`
- **Route:** `/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "jane@example.com",
  "password": "Password123!"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged in successfully",
  "token": "eyJhbGciOiJIUzI1Ni...",
  "user": { ... }
}
```

### 1.3 Get Current User Profile
- **Method:** `GET`
- **Route:** `/auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):**
```json
{
  "success": true,
  "user": { ... }
}
```

### 1.4 Update Personalization Preferences
- **Method:** `PUT`
- **Route:** `/auth/preferences`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "botName": "Aura AI",
  "theme": "dark",
  "tone": "coding",
  "customPrompt": "Always write TypeScript examples and mention space complexity."
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Preferences updated successfully",
  "preferences": { ... }
}
```

---

## 2. Conversation & Chat Endpoints

### 2.1 Get All Conversations
- **Method:** `GET`
- **Route:** `/chat/conversations`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):**
```json
{
  "success": true,
  "count": 3,
  "conversations": [
    {
      "_id": "65b...",
      "title": "Explain React Server Components",
      "category": "coding",
      "lastMessageAt": "2026-11-23T10:00:00.000Z",
      "updatedAt": "2026-11-23T10:00:00.000Z"
    }
  ]
}
```

### 2.2 Create New Conversation
- **Method:** `POST`
- **Route:** `/chat/conversations`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "title": "New Chat",
  "category": "general"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "conversation": { ... }
}
```

### 2.3 Get Conversation & History
- **Method:** `GET`
- **Route:** `/chat/conversations/:id`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):**
```json
{
  "success": true,
  "conversation": { ... },
  "messages": [
    {
      "_id": "...",
      "sender": "user",
      "content": "What is Next.js?",
      "createdAt": "..."
    },
    {
      "_id": "...",
      "sender": "assistant",
      "content": "Next.js is a React framework...",
      "rating": 5,
      "isLiked": true
    }
  ]
}
```

### 2.4 Update Conversation (Rename / Pin)
- **Method:** `PUT`
- **Route:** `/chat/conversations/:id`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "title": "Renamed Chat Title",
  "pinned": true
}
```

### 2.5 Delete Conversation
- **Method:** `DELETE`
- **Route:** `/chat/conversations/:id`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Conversation deleted successfully"
}
```

### 2.6 Send Message (REST API Fallback)
- **Method:** `POST`
- **Route:** `/chat/message`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "conversationId": "65b...",
  "content": "Explain binary search with an example."
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "conversationId": "65b...",
  "userMessage": { ... },
  "aiMessage": {
    "_id": "...",
    "sender": "assistant",
    "content": "Binary search is an efficient algorithm...",
    "model": "gpt-4o-mini",
    "tokensUsed": 150
  }
}
```

### 2.7 React to Message (Thumbs Up / Down)
- **Method:** `PUT`
- **Route:** `/chat/messages/:id/react`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "isLiked": true
}
```

---

## 3. Rating & Feedback Endpoint

### 3.1 Submit Feedback
- **Method:** `POST`
- **Route:** `/feedback`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "conversationId": "65b...",
  "messageId": "65b...",
  "rating": 5,
  "tag": "helpful",
  "comment": "Accurate and clear code explanation!"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Feedback submitted successfully. Thank you!",
  "feedback": { ... }
}
```

---

## 4. Admin Analytics Endpoint

### 4.1 Get Dashboard Telemetry
- **Method:** `GET`
- **Route:** `/admin/analytics`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** Private (Admin role only)
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalUsers": 25,
    "totalConversations": 84,
    "totalMessages": 412,
    "aiMessages": 206,
    "avgRating": 4.88,
    "ratedCount": 42,
    "recentFeedbacks": [ ... ],
    "systemStatus": {
      "database": "MongoDB Atlas / Connected",
      "aiProvider": "OpenAI (gpt-4o-mini)",
      "uptime": 1420.5,
      "nodeVersion": "v20.x",
      "environment": "development"
    }
  }
}
```

---

## 5. WebSockets (Socket.io) Real-Time Events

| Event Name | Direction | Payload | Description |
|---|---|---|---|
| `connection` | Client -> Server | `{ auth: { token } }` | Authenticates WebSocket connection using JWT |
| `join_conversation` | Client -> Server | `{ conversationId }` | Joins conversation room |
| `send_message` | Client -> Server | `{ conversationId, content }` | Submits message to be processed |
| `new_message` | Server -> Client | `{ conversationId, message }` | Broadcasts user message to room |
| `ai_typing` | Server -> Client | `{ conversationId, isTyping: true/false }` | Displays/hides typing animation |
| `ai_chunk` | Server -> Client | `{ conversationId, chunk, accumulated }` | Streams token chunk in real-time |
| `ai_response_complete` | Server -> Client | `{ conversationId, message }` | Emits finalized AI message with DB ID |
