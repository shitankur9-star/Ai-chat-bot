import React, { useRef, useEffect } from 'react';
import MessageItem from './MessageItem';
import { SUGGESTED_PROMPTS } from '../utils/constants';
import { Bot, Sparkles } from 'lucide-react';

export default function ChatArea({
  messages = [],
  isGenerating = false,
  streamChunk = '',
  botName = 'Nova AI',
  tone = 'casual',
  onSelectPrompt,
  onReact,
  onOpenFeedback,
}) {
  const bottomRef = useRef(null);

  // Auto scroll down on new messages or streaming chunks
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamChunk, isGenerating]);

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.length === 0 && !isGenerating ? (
        /* Empty State / Welcome Screen */
        <div className="max-w-2xl mx-auto px-4 py-12 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/20 mb-4 animate-bounce">
            <Bot className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
            Welcome to {botName}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-8">
            Your real-time AI assistant with custom personality tone, powered by
            Next.js, Node.js, Express, Socket.io, and MongoDB.
          </p>

          <div className="w-full">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              <span>Suggested Starters</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {SUGGESTED_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectPrompt(item.prompt)}
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 shadow-sm hover:shadow transition group"
                >
                  <div className="flex items-center space-x-2 font-medium text-xs text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 mb-1">
                    <span>{item.icon}</span>
                    <span>{item.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {item.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Messages History */
        <div className="divide-y divide-transparent">
          {messages.map((msg, index) => (
            <MessageItem
              key={msg._id || index}
              message={msg}
              botName={botName}
              onReact={onReact}
              onOpenFeedback={onOpenFeedback}
            />
          ))}

          {/* Real-time Streaming message preview */}
          {isGenerating && streamChunk && (
            <MessageItem
              key="streaming-temp"
              message={{
                sender: 'assistant',
                content: streamChunk,
                createdAt: new Date(),
              }}
              botName={botName}
            />
          )}

          {/* Typing Indicator dots */}
          {isGenerating && !streamChunk && (
            <div className="py-4 px-4 sm:px-6 flex space-x-3 sm:space-x-4 bg-slate-50/70 dark:bg-slate-900/40">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="flex items-center space-x-1.5 bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-none border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          <div ref={bottomRef} className="h-4" />
        </div>
      )}
    </div>
  );
}
