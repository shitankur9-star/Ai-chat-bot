# 🏗️ Architecture & System Design

## 1. High-Level System Architecture

```
[ Next.js Client (React + Tailwind CSS) ]
                   │
                   │ WebSocket (Socket.io) & REST API (Axios)
                   ▼
     [ Node.js + Express.js API Gateway ]
        │                 │              │
        ▼                 ▼              ▼
  [ JWT Auth ]    [ AI Integration ]  [ Storage Layer ]
  (Middleware)      (OpenAI / Local)   (Mongoose ODM)
                                             │
                                             ▼
                                     [ MongoDB Database ]
```

---

## 2. Real-Time Message Flow (WebSockets)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Next.js (Socket.io Client)
    participant Backend as Express + Socket.io Server
    participant AI as OpenAI GPT Service
    participant DB as MongoDB Atlas

    User->>Frontend: Types prompt & clicks Send (or Enter)
    Frontend->>Backend: emit("send_message", { convId, content })
    Backend->>DB: Save user message
    Backend-->>Frontend: emit("new_message", userMsg)
    Backend-->>Frontend: emit("ai_typing", { isTyping: true })
    
    Backend->>AI: Stream Chat Completion (gpt-4o-mini)
    loop Token Streaming
        AI-->>Backend: Yield token chunk
        Backend-->>Frontend: emit("ai_chunk", { chunk, accumulated })
        Frontend-->>User: Renders text incrementally
    end

    Backend->>DB: Save complete AI message
    Backend-->>Frontend: emit("ai_typing", { isTyping: false })
    Backend-->>Frontend: emit("ai_response_complete", savedAiMsg)
```

---

## 3. Database Schema (Mongoose / MongoDB)

```mermaid
erDiagram
    USER ||--o{ CONVERSATION : owns
    USER ||--o{ FEEDBACK : submits
    CONVERSATION ||--|{ MESSAGE : contains
    MESSAGE ||--o{ FEEDBACK : receives

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role "user | admin"
        object preferences "botName, theme, tone, customPrompt"
        date createdAt
    }

    CONVERSATION {
        ObjectId _id PK
        ObjectId user FK
        string title
        string category
        object botSettings
        boolean pinned
        date lastMessageAt
        date createdAt
    }

    MESSAGE {
        ObjectId _id PK
        ObjectId conversationId FK
        string sender "user | assistant | system"
        string content
        number rating "1 to 5"
        boolean isLiked
        string feedback
        number tokensUsed
        string model
        date createdAt
    }

    FEEDBACK {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId conversationId FK
        ObjectId messageId FK
        number rating
        string tag "helpful | accurate | confusing | incorrect"
        string comment
        date createdAt
    }
```
