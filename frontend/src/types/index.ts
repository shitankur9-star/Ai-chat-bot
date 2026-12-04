export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  theme: 'light' | 'dark' | 'system';
  chatSettings: {
    displayName: string;
    responseFormat: 'markdown' | 'plain';
    enterToSend: boolean;
  };
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface Conversation {
  _id: string;
  userId: string;
  title: string;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  _id: string;
  conversationId: string;
  userId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  feedback?: 'positive' | 'negative' | null;
  metadata?: {
    tokensUsed: number;
    model: string;
    processingTime: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Feedback {
  _id: string;
  userId: string;
  conversationId: string;
  messageId: string;
  rating: 'positive' | 'negative';
  comment: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  isStreaming: boolean;
  error: string | null;
}

export interface SocketEvents {
  messageCreated: { message: Message; tempId: string };
  streamChunk: { conversationId: string; content: string; tempId: string; regenerating?: boolean; originalMessageId?: string };
  messageComplete: { message: Message; conversationId: string };
  messageRegenerated: { message: Message };
  generationStopped: { conversationId: string };
  error: { message: string };
}