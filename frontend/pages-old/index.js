import React, { useState, useEffect, useRef, useCallback } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import ChatInput from '../components/ChatInput';
import FeedbackModal from '../components/FeedbackModal';
import SettingsModal from '../components/SettingsModal';
import { useAuth } from '../context/AuthContext';
import { initSocketClient, getSocket } from '../services/socket';
import api from '../services/api';

export default function Home() {
  const { user } = useAuth();

  // Conversations & Messages State
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [messages, setMessages] = useState([]);
  
  // Real-time Streaming & Typing state
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamChunk, setStreamChunk] = useState('');
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  // Modals & UI states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackTargetMessage, setFeedbackTargetMessage] = useState(null);

  const activeConvRef = useRef(activeConversationId);
  activeConvRef.current = activeConversationId;

  // 1. Fetch conversations on load
  const loadConversations = useCallback(async () => {
    try {
      const { data } = await api.get('/chat/conversations');
      if (data.success) {
        setConversations(data.conversations);
        if (data.conversations.length > 0 && !activeConvRef.current) {
          selectConversation(data.conversations[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }, []);

  // 2. Select conversation and load messages
  const selectConversation = async (convId) => {
    if (!convId) return;
    setActiveConversationId(convId);
    setStreamChunk('');
    setIsGenerating(false);

    try {
      const { data } = await api.get(`/chat/conversations/${convId}`);
      if (data.success) {
        setMessages(data.messages || []);
      }

      // Tell socket to join this conversation room
      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit('join_conversation', { conversationId: convId });
      }
    } catch (err) {
      console.error('Failed to load messages for conversation:', err);
    }
  };

  // 3. Initialize Socket.io listeners
  useEffect(() => {
    loadConversations();

    const socket = initSocketClient();
    if (!socket) return;

    socket.on('connect', () => {
      setIsSocketConnected(true);
      if (activeConvRef.current) {
        socket.emit('join_conversation', { conversationId: activeConvRef.current });
      }
    });

    socket.on('disconnect', () => {
      setIsSocketConnected(false);
    });

    socket.on('new_message', ({ conversationId, message }) => {
      if (conversationId === activeConvRef.current) {
        setMessages((prev) => {
          // Avoid duplicate user message if already added locally
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
      }
      // Update lastMessageAt in sidebar list
      setConversations((prev) =>
        prev.map((c) =>
          c._id === conversationId ? { ...c, updatedAt: new Date() } : c
        )
      );
    });

    socket.on('ai_typing', ({ conversationId, isTyping }) => {
      if (conversationId === activeConvRef.current) {
        setIsGenerating(isTyping);
        if (!isTyping) {
          setStreamChunk('');
        }
      }
    });

    socket.on('ai_chunk', ({ conversationId, chunk, accumulated }) => {
      if (conversationId === activeConvRef.current) {
        setStreamChunk(accumulated);
      }
    });

    socket.on('ai_response_complete', ({ conversationId, message }) => {
      if (conversationId === activeConvRef.current) {
        setIsGenerating(false);
        setStreamChunk('');
        setMessages((prev) => [...prev, message]);
      }
      // Refresh conversation list to capture title updates
      loadConversations();
    });

    socket.on('conversation_created', (newConv) => {
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newConv._id);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('new_message');
      socket.off('ai_typing');
      socket.off('ai_chunk');
      socket.off('ai_response_complete');
      socket.off('conversation_created');
    };
  }, [loadConversations]);

  // 4. Create new conversation
  const handleNewConversation = async (categoryOverride) => {
    try {
      const category = categoryOverride || selectedCategory || 'general';
      const { data } = await api.post('/chat/conversations', {
        title: 'New Conversation',
        category,
        botSettings: user?.preferences,
      });

      if (data.success) {
        setConversations((prev) => [data.conversation, ...prev]);
        setActiveConversationId(data.conversation._id);
        setMessages([]);
        setStreamChunk('');
        setIsGenerating(false);

        const socket = getSocket();
        if (socket && socket.connected) {
          socket.emit('join_conversation', { conversationId: data.conversation._id });
        }
      }
    } catch (err) {
      console.error('Failed to create new conversation:', err);
    }
  };

  // 5. Send message (Socket with REST fallback)
  const handleSendMessage = async (content) => {
    if (!content.trim()) return;

    const socket = getSocket();

    // Check if socket is available and connected
    if (socket && socket.connected) {
      setIsGenerating(true);
      setStreamChunk('');
      socket.emit('send_message', {
        conversationId: activeConversationId,
        content: content.trim(),
      });
    } else {
      // Fallback to REST API
      try {
        setIsGenerating(true);
        // Optimistically add user message
        const optimisticUserMsg = {
          _id: `temp_${Date.now()}`,
          sender: 'user',
          content: content.trim(),
          createdAt: new Date(),
        };
        setMessages((prev) => [...prev, optimisticUserMsg]);

        const { data } = await api.post('/chat/message', {
          conversationId: activeConversationId,
          content: content.trim(),
        });

        if (data.success) {
          if (!activeConversationId) {
            setActiveConversationId(data.conversationId);
          }
          setMessages((prev) => [
            ...prev.filter((m) => m._id !== optimisticUserMsg._id),
            data.userMessage,
            data.aiMessage,
          ]);
          loadConversations();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Error sending message.');
      } finally {
        setIsGenerating(false);
      }
    }
  };

  // 6. Delete conversation
  const handleDeleteConversation = async (convId) => {
    try {
      await api.delete(`/chat/conversations/${convId}`);
      setConversations((prev) => prev.filter((c) => c._id !== convId));
      if (activeConversationId === convId) {
        const remaining = conversations.filter((c) => c._id !== convId);
        if (remaining.length > 0) {
          selectConversation(remaining[0]._id);
        } else {
          setActiveConversationId(null);
          setMessages([]);
        }
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  // 7. Rename conversation
  const handleRenameConversation = async (convId, newTitle) => {
    try {
      const { data } = await api.put(`/chat/conversations/${convId}`, {
        title: newTitle,
      });
      if (data.success) {
        setConversations((prev) =>
          prev.map((c) => (c._id === convId ? { ...c, title: newTitle } : c))
        );
      }
    } catch (err) {
      console.error('Failed to rename conversation:', err);
    }
  };

  // 8. Message Reactions (Thumbs Up / Down)
  const handleReact = async (messageId, { isLiked }) => {
    try {
      await api.put(`/chat/messages/${messageId}/react`, { isLiked });
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, isLiked } : m))
      );
    } catch (err) {
      console.error('Failed to update reaction:', err);
    }
  };

  // 9. Open Feedback Modal
  const handleOpenFeedback = (message) => {
    setFeedbackTargetMessage(message);
    setFeedbackModalOpen(true);
  };

  const handleFeedbackSubmitted = (messageId, rating) => {
    setMessages((prev) =>
      prev.map((m) => (m._id === messageId ? { ...m, rating } : m))
    );
  };

  const botName = user?.preferences?.botName || 'Nova AI';
  const tone = user?.preferences?.tone || 'casual';

  return (
    <ProtectedRoute>
      <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950">
        {/* Sidebar */}
        <Sidebar
          conversations={conversations}
          activeId={activeConversationId}
          selectedCategory={selectedCategory}
          onChangeCategory={setSelectedCategory}
          onSelectConversation={selectConversation}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
          onRenameConversation={handleRenameConversation}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative">
          {/* Header */}
          <Header
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onOpenSettings={() => setSettingsOpen(true)}
            isSocketConnected={isSocketConnected}
          />

          {/* Messages & Chat Scroll Area */}
          <ChatArea
            messages={messages}
            isGenerating={isGenerating}
            streamChunk={streamChunk}
            botName={botName}
            tone={tone}
            onSelectPrompt={handleSendMessage}
            onReact={handleReact}
            onOpenFeedback={handleOpenFeedback}
          />

          {/* Chat Input Bar */}
          <ChatInput
            onSendMessage={handleSendMessage}
            isGenerating={isGenerating}
            onStopGeneration={() => setIsGenerating(false)}
            botName={botName}
          />
        </div>

        {/* Modals */}
        <SettingsModal
          isOpen={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />

        <FeedbackModal
          isOpen={feedbackModalOpen}
          onClose={() => {
            setFeedbackModalOpen(false);
            setFeedbackTargetMessage(null);
          }}
          message={feedbackTargetMessage}
          conversationId={activeConversationId}
          onFeedbackSubmitted={handleFeedbackSubmitted}
        />
      </div>
    </ProtectedRoute>
  );
}
