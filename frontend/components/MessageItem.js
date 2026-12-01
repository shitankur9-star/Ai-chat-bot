import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Bot, 
  User, 
  Copy, 
  Check, 
  ThumbsUp, 
  ThumbsDown, 
  Star, 
  MessageSquare
} from 'lucide-react';
import { copyToClipboard, formatDate } from '../utils/helpers';

export default function MessageItem({
  message,
  botName = 'Nova AI',
  onReact,
  onOpenFeedback,
}) {
  const [copiedCodeId, setCopiedCodeId] = useState(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const isUser = message.sender === 'user';

  const handleCopyMessage = async () => {
    await copyToClipboard(message.content);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2000);
  };

  const handleCopyCode = async (codeText, index) => {
    await copyToClipboard(codeText);
    setCopiedCodeId(index);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  return (
    <div
      className={`py-4 px-4 sm:px-6 flex space-x-3 sm:space-x-4 transition-colors ${
        isUser
          ? 'bg-transparent justify-end'
          : 'bg-slate-50/70 dark:bg-slate-900/40 border-y border-slate-100 dark:border-slate-800/60'
      }`}
    >
      <div
        className={`flex space-x-3 sm:space-x-4 max-w-3xl w-full ${
          isUser ? 'ml-auto justify-end' : 'mr-auto justify-start'
        }`}
      >
        {/* Avatar (for Assistant) */}
        {!isUser && (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm flex-shrink-0 mt-0.5">
            <Bot className="w-4 h-4" />
          </div>
        )}

        {/* Message Bubble & Content */}
        <div className={`flex-1 min-w-0 ${isUser ? 'max-w-xl' : 'max-w-2xl'}`}>
          {/* Header Name & Timestamp */}
          <div
            className={`flex items-center space-x-2 mb-1 text-xs ${
              isUser ? 'justify-end text-slate-500' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {isUser ? 'You' : botName}
            </span>
            <span>•</span>
            <span className="text-[11px] text-slate-400">
              {formatDate(message.createdAt || new Date())}
            </span>
          </div>

          {/* Bubble */}
          <div
            className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              isUser
                ? 'bg-blue-600 text-white rounded-tr-none shadow-sm ml-auto'
                : 'bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200/80 dark:border-slate-700/60 shadow-sm'
            }`}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap">{message.content}</p>
            ) : (
              <div className="prose-chat">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      const codeString = String(children).replace(/\n$/, '');

                      if (!inline) {
                        return (
                          <div className="relative group my-2 rounded-lg overflow-hidden border border-slate-700/60">
                            <div className="bg-slate-900 px-3 py-1.5 flex items-center justify-between text-xs text-slate-400">
                              <span className="font-mono text-[11px] uppercase tracking-wider">
                                {match ? match[1] : 'code'}
                              </span>
                              <button
                                onClick={() => handleCopyCode(codeString, codeString)}
                                className="flex items-center space-x-1 hover:text-white transition"
                              >
                                {copiedCodeId === codeString ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-400">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="!m-0 !rounded-none">
                              <code className={className} {...props}>
                                {children}
                              </code>
                            </pre>
                          </div>
                        );
                      }

                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {/* Message Footer Actions (Copy, Rate, Thumbs) for Assistant */}
          {!isUser && (
            <div className="mt-1.5 flex items-center space-x-2 text-xs text-slate-400">
              <button
                onClick={handleCopyMessage}
                className="p-1 rounded hover:text-slate-700 dark:hover:text-slate-200 transition"
                title="Copy entire response"
              >
                {copiedMessage ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>

              <div className="h-3 w-px bg-slate-300 dark:bg-slate-700" />

              {/* Thumbs Up */}
              <button
                onClick={() => onReact && onReact(message._id, { isLiked: true })}
                className={`p-1 rounded transition ${
                  message.isLiked === true
                    ? 'text-blue-600 dark:text-blue-400 font-semibold'
                    : 'hover:text-slate-700 dark:hover:text-slate-200'
                }`}
                title="Good response"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>

              {/* Thumbs Down */}
              <button
                onClick={() => onReact && onReact(message._id, { isLiked: false })}
                className={`p-1 rounded transition ${
                  message.isLiked === false
                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                    : 'hover:text-slate-700 dark:hover:text-slate-200'
                }`}
                title="Bad response"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>

              <div className="h-3 w-px bg-slate-300 dark:bg-slate-700" />

              {/* Rate & Feedback Button */}
              <button
                onClick={() => onOpenFeedback && onOpenFeedback(message)}
                className="flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                title="Provide rating or feedback"
              >
                <Star className={`w-3 h-3 ${message.rating ? 'text-amber-500 fill-amber-500' : ''}`} />
                <span>{message.rating ? `${message.rating}★ Rated` : 'Rate'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Avatar (for User) */}
        {isUser && (
          <div className="w-8 h-8 rounded-xl bg-slate-800 dark:bg-slate-700 flex items-center justify-center text-white shadow-sm flex-shrink-0 mt-0.5">
            <User className="w-4 h-4" />
          </div>
        )}
      </div>
    </div>
  );
}
