'use client';

import React from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Copy, RotateCcw, ThumbsUp, ThumbsDown, Flag, Check } from 'lucide-react';
import { cn, formatTime } from '@/lib/utils';
import { Message } from '@/types';
import { useChat } from '@/context/ChatContext';
import { Button } from '@/components/ui';

interface MessageProps {
  message: Message;
  isStreaming?: boolean;
}

export function MessageComponent({ message, isStreaming }: MessageProps) {
  const { regenerateMessage, addFeedback, copyToClipboard } = useChat();
  const [copied, setCopied] = React.useState(false);
  const [showFeedback, setShowFeedback] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = (rating: 'positive' | 'negative') => {
    addFeedback(message._id, rating);
    setShowFeedback(true);
    setTimeout(() => setShowFeedback(false), 3000);
  };

  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex gap-3 max-w-[90%]',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-1">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.514 15.782 3 14.189 3 12a9 9 0 019-9h2.25a4.5 4.5 0 010 9H6.75a2.25 2.25 0 000 4.5H21a9 9 0 01-3.75 8.25" />
          </svg>
        </div>
      )}

      <div className={cn(
        'flex flex-col gap-1 max-w-full',
        isUser ? 'items-end' : 'items-start'
      )}>
        <div
          className={cn(
            'relative px-4 py-2.5 rounded-2xl',
            isUser
              ? 'bg-primary text-white rounded-br-md shadow-sm'
              : 'bg-surface border border-border rounded-bl-md'
          )}
        >
          {message.role === 'assistant' ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[[rehypeHighlight, { ignoreMissing: true }]]}
              components={{
                code: ({ children, ...props }) => {
                  const codeProps = props as React.HTMLAttributes<HTMLElement>;
                  const className = codeProps.className || '';
                  const isInline = !className.startsWith('language-');
                  if (isInline) {
                    return <code className="code-inline">{children}</code>;
                  }
                  const language = className.replace('language-', '');
                  return (
                    <pre className={cn('code-block', className)}>
                      <code className={cn('language-' + language)}>
                        {String(children).replace(/\n$/, '')}
                      </code>
                    </pre>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          ) : (
            <p className="whitespace-pre-wrap">{message.content}</p>
          )}

          {isStreaming && (
            <span className="inline-block w-1.5 h-4 bg-current animate-pulse ml-1 align-bottom" />
          )}

          <div
            className={cn(
              'absolute top-2 right-2 flex items-center gap-1 opacity-0 transition-opacity',
              isUser ? 'text-white/70' : 'text-text-muted'
            )}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '0'}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              aria-label={copied ? 'Copied' : 'Copy message'}
              className="p-1.5"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>

            {!isUser && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => regenerateMessage(message._id)}
                  disabled={isStreaming}
                  aria-label="Regenerate response"
                  className="p-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
                {message.feedback ? (
                  <span className="text-xs text-green-500 flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" />
                    Thanks for your feedback!
                  </span>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFeedback('positive')}
                      aria-label="Good response"
                      className="p-1.5"
                    >
                      <ThumbsUp className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFeedback('negative')}
                      aria-label="Bad response"
                      className="p-1.5"
                    >
                      <ThumbsDown className="w-4 h-4" />
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <div className={cn('flex items-center gap-2 text-xs text-text-muted px-1', isUser ? 'justify-end' : 'justify-start')}>
          <span>{formatTime(message.createdAt)}</span>
          {message.metadata?.tokensUsed && !isUser && (
            <span>• {message.metadata.tokensUsed} tokens</span>
          )}
          {message.feedback && !isUser && (
            <span className="text-green-500 flex items-center gap-1">
              <ThumbsUp className="w-3 h-3" />
              {message.feedback === 'positive' ? 'Helpful' : 'Not helpful'}
            </span>
          )}
        </div>
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center flex-shrink-0 mt-1">
          <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
      )}
    </motion.div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex gap-3 max-w-[90%] justify-start">
      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-1">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.514 15.782 3 14.189 3 12a9 9 0 019-9h2.25a4.5 4.5 0 010 9H6.75a2.25 2.25 0 000 4.5H21a9 9 0 01-3.75 8.25" />
        </svg>
      </div>
      <div className="bg-surface border border-border rounded-2xl rounded-bl-md px-4 py-2.5">
        <div className="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
}

export function WelcomeScreen() {
  const suggestions = [
    { title: 'Learn something new', prompt: 'Explain quantum computing in simple terms' },
    { title: 'Code assistance', prompt: 'Write a React component for a todo list with TypeScript' },
    { title: 'Creative writing', prompt: 'Write a short story about a robot learning to paint' },
    { title: 'Analysis & summary', prompt: 'Summarize the key points of the latest IPCC climate report' },
    { title: 'Language help', prompt: 'Translate this to Spanish: "The quick brown fox jumps over the lazy dog"' },
    { title: 'Problem solving', prompt: 'Help me plan a 2-week trip to Japan on a budget' },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6"
      >
        <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.514 15.782 3 14.189 3 12a9 9 0 019-9h2.25a4.5 4.5 0 010 9H6.75a2.25 2.25 0 000 4.5H21a9 9 0 01-3.75 8.25" />
        </svg>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-3xl md:text-4xl font-bold text-foreground mb-4"
      >
        How can I help you today?
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg text-text-muted max-w-xl mb-8"
      >
        I can help with questions, coding, writing, analysis, and much more. Just start a conversation!
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-3xl"
      >
        {suggestions.map((suggestion, index) => (
          <motion.button
            key={suggestion.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + index * 0.1 }}
            onClick={() => {}}
            className="card p-4 text-left hover:border-primary/50 transition-colors group"
          >
            <h3 className="font-medium text-foreground mb-1">{suggestion.title}</h3>
            <p className="text-sm text-text-muted group-hover:text-foreground transition-colors">{suggestion.prompt}</p>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}