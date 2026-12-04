'use client';

import React, { useRef, useImperativeHandle, forwardRef, useState, useCallback } from 'react';
import { Send, X, Mic, Paperclip, Smile } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useChat } from '@/context/ChatContext';
import { Button } from '@/components/ui';

export interface MessageComposerRef {
  focus: () => void;
  clear: () => void;
}

interface MessageComposerProps {
  disabled?: boolean;
  onSend?: () => void;
}

export const MessageComposer = forwardRef<MessageComposerRef, MessageComposerProps>(
  ({ disabled, onSend }, ref) => {
    const { sendMessage, stopGeneration, isStreaming } = useChat();
    const [content, setContent] = useState('');
    const [showStop, setShowStop] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const MAX_LENGTH = 10000;

    useImperativeHandle(ref, () => ({
      focus: () => textareaRef.current?.focus(),
      clear: () => setContent(''),
    }));

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    }, []);

    const handleSend = useCallback(() => {
      const trimmed = content.trim();
      if (!trimmed || disabled || isStreaming) return;

      sendMessage(trimmed);
      setContent('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
      onSend?.();
    }, [content, disabled, isStreaming, sendMessage, onSend]);

    const handleStop = useCallback(() => {
      stopGeneration();
      setShowStop(false);
    }, [stopGeneration]);

    const adjustHeight = useCallback(() => {
      const textarea = textareaRef.current;
      if (textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
      }
    }, []);

    React.useEffect(() => {
      if (isStreaming && content) {
        setShowStop(true);
      } else if (!isStreaming) {
        setShowStop(false);
      }
    }, [isStreaming, content]);

    return (
      <div className="relative bg-surface/80 backdrop-blur-sm border-t border-border p-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                adjustHeight();
              }}
              onKeyDown={handleKeyDown}
              placeholder={isStreaming ? 'AI is responding...' : disabled ? 'Start a new conversation to chat' : 'Message AI Chat Bot... (Shift+Enter for new line)'}
              disabled={disabled || isStreaming}
              rows={1}
              className={cn(
                'w-full px-4 py-3 pr-16 bg-background border border-border rounded-xl',
                'text-foreground placeholder-text-muted',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
                'resize-none transition-all duration-200',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'max-h-[200px] overflow-y-auto'
              )}
              style={{ minHeight: '52px' }}
              aria-label="Message input"
              maxLength={MAX_LENGTH}
            />

            <div className="absolute bottom-3 right-3 flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled || !content.trim() || isStreaming}
                onClick={handleSend}
                aria-label="Send message"
                className={cn(
                  'p-2',
                  content.trim() && !disabled && !isStreaming
                    ? 'text-primary'
                    : 'text-text-muted'
                )}
              >
                <Send className="w-5 h-5" />
              </Button>

              {isStreaming && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleStop}
                  aria-label="Stop generation"
                  className="p-2 text-red-500 hover:bg-red-500/10"
                >
                  <X className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <span>{content.length}/{MAX_LENGTH}</span>
              {content.length > MAX_LENGTH * 0.9 && (
                <span className="text-orange-500">Approaching limit</span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" disabled aria-label="Attach file">
                <Paperclip className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" disabled aria-label="Voice input">
                <Mic className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" disabled aria-label="Emoji">
                <Smile className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

MessageComposer.displayName = 'MessageComposer';