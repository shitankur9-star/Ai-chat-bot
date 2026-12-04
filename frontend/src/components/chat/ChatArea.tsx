'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useChat } from '@/context/ChatContext';
import { MessageComponent, TypingIndicator, WelcomeScreen } from './Message';
import { MessageComposer } from './MessageComposer';
import { cn } from '@/lib/utils';
import { MessageComposerRef } from './MessageComposer';

export function ChatArea() {
  const { messages, currentConversation, isLoading, isStreaming, loadMoreMessages, fetchConversations } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<MessageComposerRef | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming, scrollToBottom]);

  useEffect(() => {
    if (currentConversation) {
      fetchConversations(1);
    }
  }, [currentConversation, fetchConversations]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    if (target.scrollTop === 0 && !isLoading) {
      loadMoreMessages();
    }
  }, [isLoading, loadMoreMessages]);

  if (!currentConversation) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <WelcomeScreen />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden min-h-0">
      <div
        ref={scrollAreaRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {isLoading && messages.length === 0 && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        )}

        {messages.map((message, index) => (
          <MessageComponent
            key={`${message._id}-${index}`}
            message={message}
            isStreaming={isStreaming && index === messages.length - 1 && message.role === 'assistant'}
          />
        ))}

        {isStreaming && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
          <TypingIndicator />
        )}

        <div ref={messagesEndRef} />
      </div>

      <MessageComposer
        ref={composerRef}
        disabled={!currentConversation}
      />
    </div>
  );
}