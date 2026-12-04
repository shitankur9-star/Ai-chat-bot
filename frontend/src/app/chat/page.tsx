'use client';

import React from 'react';
import { useChat } from '@/context/ChatContext';
import { Button } from '@/components/ui';
import { Plus } from 'lucide-react';

export default function ChatPage() {
  const { createConversation, selectConversation } = useChat();

  const handleNewChat = async () => {
    const conversation = await createConversation();
    await selectConversation(conversation);
  };

  return (
    <div className="h-full">
      <div className="absolute top-4 right-4 z-10" style={{ pointerEvents: 'none' }}>
        <Button
          onClick={handleNewChat}
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          className="pointer-events-auto"
        >
          New Chat
        </Button>
      </div>
    </div>
  );
}