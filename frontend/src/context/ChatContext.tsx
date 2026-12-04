'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Conversation, Message, ChatState } from '@/types';
import { api } from '@/services/api';
import { useSocket } from '@/hooks/useSocket';

interface ChatContextType extends ChatState {
  fetchConversations: (page?: number) => Promise<void>;
  createConversation: (title?: string) => Promise<Conversation>;
  selectConversation: (conversation: Conversation | null) => Promise<void>;
  updateConversationTitle: (id: string, title: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  deleteAllConversations: () => Promise<void>;
  searchConversations: (query: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  regenerateMessage: (messageId: string) => Promise<void>;
  stopGeneration: () => void;
  addFeedback: (messageId: string, rating: 'positive' | 'negative') => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  clearError: () => void;
  copyToClipboard: (text: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ChatState>({
    conversations: [],
    currentConversation: null,
    messages: [],
    isLoading: false,
    isStreaming: false,
    error: null,
  });

  const [messagePage, setMessagePage] = useState(1);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  const { socket, isConnected } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleMessageCreated = (data: { message: Message; tempId: string }) => {
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, data.message],
      }));
    };

    const handleStreamChunk = (data: { conversationId: string; content: string; tempId: string; regenerating?: boolean; originalMessageId?: string }) => {
      if (data.regenerating && data.originalMessageId) {
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m._id === data.originalMessageId ? { ...m, content: m.content + data.content } : m
          ),
        }));
      } else {
        setState((prev) => {
          const lastMsg = prev.messages[prev.messages.length - 1];
          if (lastMsg && lastMsg.role === 'assistant' && lastMsg.status === 'sent') {
            return {
              ...prev,
              messages: prev.messages.map((m, i) =>
                i === prev.messages.length - 1 ? { ...m, content: m.content + data.content } : m
              ),
            };
          }
          return {
            ...prev,
            messages: [...prev.messages, { ...data, role: 'assistant', content: data.content, _id: `temp-${data.tempId}`, conversationId: data.conversationId, userId: '', status: 'sent', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }],
          };
        });
      }
    };

    const handleMessageComplete = (data: { message: Message; conversationId: string }) => {
      setState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m._id.startsWith('temp-') && m.conversationId === data.conversationId
            ? data.message
            : m
        ),
        isStreaming: false,
      }));
      setAbortController(null);
    };

    const handleMessageRegenerated = (data: { message: Message }) => {
      setState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m._id === data.message._id ? data.message : m
        ),
        isStreaming: false,
      }));
      setAbortController(null);
    };

    const handleGenerationStopped = () => {
      setState((prev) => ({ ...prev, isStreaming: false }));
      setAbortController(null);
    };

    const handleError = (data: { message: string }) => {
      setState((prev) => ({ ...prev, error: data.message, isStreaming: false }));
      setAbortController(null);
    };

    socket.on('messageCreated', handleMessageCreated);
    socket.on('streamChunk', handleStreamChunk);
    socket.on('messageComplete', handleMessageComplete);
    socket.on('messageRegenerated', handleMessageRegenerated);
    socket.on('generationStopped', handleGenerationStopped);
    socket.on('error', handleError);

    return () => {
      socket.off('messageCreated', handleMessageCreated);
      socket.off('streamChunk', handleStreamChunk);
      socket.off('messageComplete', handleMessageComplete);
      socket.off('messageRegenerated', handleMessageRegenerated);
      socket.off('generationStopped', handleGenerationStopped);
      socket.off('error', handleError);
    };
  }, [socket]);

  const fetchConversations = useCallback(async (page = 1) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await api.get('/conversations', { params: { page, limit: 20 } });
      setState((prev) => ({
        ...prev,
        conversations: page === 1 ? response.data.data.conversations : [...prev.conversations, ...response.data.data.conversations],
        isLoading: false,
      }));
    } catch (error: unknown) {
      setState((prev) => ({ ...prev, error: (error as Error).message, isLoading: false }));
    }
  }, []);

  const createConversation = useCallback(async (title?: string) => {
    const response = await api.post('/conversations', { title });
    const conversation = response.data.data.conversation;
    setState((prev) => ({
      ...prev,
      conversations: [conversation, ...prev.conversations],
    }));
    return conversation;
  }, []);

  const selectConversation = useCallback(async (conversation: Conversation | null) => {
    setState((prev) => ({ ...prev, currentConversation: conversation, messages: [], isLoading: true }));
    setMessagePage(1);
    setHasMoreMessages(true);

    if (conversation) {
      try {
        const response = await api.get(`/conversations/${conversation._id}/messages`, { params: { page: 1, limit: 50 } });
        setState((prev) => ({
          ...prev,
          messages: response.data.data.messages.reverse(),
          isLoading: false,
        }));
        setHasMoreMessages(response.data.data.pagination.page < response.data.data.pagination.pages);
      } catch (error: unknown) {
        setState((prev) => ({ ...prev, error: (error as Error).message, isLoading: false }));
      }

      if (socket && isConnected) {
        socket.emit('joinConversation', conversation._id);
      }
    }
  }, [socket, isConnected]);

  const updateConversationTitle = useCallback(async (id: string, title: string) => {
    await api.patch(`/conversations/${id}`, { title });
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) => (c._id === id ? { ...c, title } : c)),
      currentConversation: prev.currentConversation?._id === id ? { ...prev.currentConversation, title } : prev.currentConversation,
    }));
  }, []);

  const deleteConversation = useCallback(async (id: string) => {
    await api.delete(`/conversations/${id}`);
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.filter((c) => c._id !== id),
      currentConversation: prev.currentConversation?._id === id ? null : prev.currentConversation,
      messages: prev.currentConversation?._id === id ? [] : prev.messages,
    }));
  }, []);

  const deleteAllConversations = useCallback(async () => {
    await api.delete('/conversations');
    setState((prev) => ({
      ...prev,
      conversations: [],
      currentConversation: null,
      messages: [],
    }));
  }, []);

  const searchConversations = useCallback(async (query: string) => {
    if (!query.trim()) {
      await fetchConversations(1);
      return;
    }
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      const response = await api.get('/conversations/search', { params: { q: query, page: 1, limit: 20 } });
      setState((prev) => ({
        ...prev,
        conversations: response.data.data.conversations,
        isLoading: false,
      }));
    } catch (error: unknown) {
      setState((prev) => ({ ...prev, error: (error as Error).message, isLoading: false }));
    }
  }, [fetchConversations]);

  const sendMessage = useCallback(async (content: string) => {
    if (!state.currentConversation || state.isStreaming) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticMessage: Message = {
      _id: tempId,
      conversationId: state.currentConversation._id,
      userId: '',
      role: 'user',
      content,
      status: 'sent',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, optimisticMessage],
      isStreaming: true,
    }));

    const controller = new AbortController();
    setAbortController(controller);

    try {
      if (socket && isConnected) {
        socket.emit('sendMessage', {
          conversationId: state.currentConversation._id,
          content,
          tempId,
        });
      } else {
        await api.post(`/conversations/${state.currentConversation._id}/messages`, { content });
      }
    } catch (error: unknown) {
      if ((error as Error).name !== 'AbortError') {
        setState((prev) => ({
          ...prev,
          messages: prev.messages.filter((m) => m._id !== tempId),
          error: (error as Error).message,
          isStreaming: false,
        }));
        setAbortController(null);
      }
    }
  }, [state.currentConversation, state.isStreaming, socket, isConnected]);

  const regenerateMessage = useCallback(async (messageId: string) => {
    if (state.isStreaming) return;

    const message = state.messages.find((m) => m._id === messageId);
    if (!message || message.role !== 'assistant') return;

    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m._id === messageId ? { ...m, content: '', status: 'sent' as const } : m
      ),
      isStreaming: true,
    }));

    const controller = new AbortController();
    setAbortController(controller);

    try {
      if (socket && isConnected) {
        socket.emit('regenerateMessage', { messageId });
      } else {
        await api.post(`/messages/${messageId}/regenerate`);
      }
    } catch (error: unknown) {
      if ((error as Error).name !== 'AbortError') {
        setState((prev) => ({ ...prev, error: (error as Error).message, isStreaming: false }));
        setAbortController(null);
      }
    }
  }, [state.messages, state.isStreaming, socket, isConnected]);

  const stopGeneration = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }
    if (socket && isConnected && state.currentConversation) {
      socket.emit('stopGeneration', { conversationId: state.currentConversation._id });
    }
    setState((prev) => ({ ...prev, isStreaming: false }));
  }, [abortController, socket, isConnected, state.currentConversation]);

  const addFeedback = useCallback(async (messageId: string, rating: 'positive' | 'negative') => {
    try {
      await api.post(`/messages/${messageId}/feedback`, { rating });
      setState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m._id === messageId ? { ...m, feedback: rating } : m
        ),
      }));
    } catch (error: unknown) {
      setState((prev) => ({ ...prev, error: (error as Error).message }));
    }
  }, []);

  const loadMoreMessages = useCallback(async () => {
    if (!state.currentConversation || !hasMoreMessages || state.isLoading) return;

    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      const nextPage = messagePage + 1;
      const response = await api.get(`/conversations/${state.currentConversation._id}/messages`, {
        params: { page: nextPage, limit: 50 },
      });
      setState((prev) => ({
        ...prev,
        messages: [...response.data.data.messages.reverse(), ...prev.messages],
        isLoading: false,
      }));
      setMessagePage(nextPage);
      setHasMoreMessages(response.data.data.pagination.page < response.data.data.pagination.pages);
    } catch (error: unknown) {
      setState((prev) => ({ ...prev, error: (error as Error).message, isLoading: false }));
    }
  }, [state.currentConversation, hasMoreMessages, state.isLoading, messagePage]);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('Failed to copy:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      textArea.remove();
    }
  }, []);

  return (
    <ChatContext.Provider
      value={{
        ...state,
        fetchConversations,
        createConversation,
        selectConversation,
        updateConversationTitle,
        deleteConversation,
        deleteAllConversations,
        searchConversations,
        sendMessage,
        regenerateMessage,
        stopGeneration,
        addFeedback,
        loadMoreMessages,
        clearError,
        copyToClipboard,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}