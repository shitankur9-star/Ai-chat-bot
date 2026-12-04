import React, { useState } from 'react';
import { 
  Plus, 
  MessageSquare, 
  Trash2, 
  Search, 
  X, 
  Edit2, 
  Check, 
  Sparkles,
  Bot
} from 'lucide-react';
import { formatDate, truncate } from '../utils/helpers';
import { CHAT_CATEGORIES } from '../utils/constants';

export default function Sidebar({
  conversations = [],
  activeId = null,
  selectedCategory = 'general',
  onChangeCategory,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  isOpen,
  onClose,
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const filtered = conversations.filter((c) => {
    const matchesSearch = (c.title || 'New Conversation')
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCategory =
      categoryFilter === 'all' || (c.category || 'general') === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const startEditing = (e, conv) => {
    e.stopPropagation();
    setEditingId(conv._id);
    setEditTitle(conv.title);
  };

  const handleSaveTitle = async (e, convId) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      await onRenameConversation(convId, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-72 bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Header / Branding */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2 font-bold text-slate-800 dark:text-white">
            <div className="p-1.5 rounded-lg bg-blue-600 text-white">
              <Bot className="w-4 h-4" />
            </div>
            <span>AI Chat Assistant</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button & Category Selector */}
        <div className="p-3 space-y-2">
          <button
            onClick={() => {
              onNewConversation(selectedCategory);
              if (window.innerWidth < 768) onClose();
            }}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium text-sm shadow-sm hover:from-blue-700 hover:to-indigo-700 transition active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>New Conversation</span>
          </button>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>New chat category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => onChangeCategory && onChangeCategory(e.target.value)}
              aria-label="New conversation category"
              className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {CHAT_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Bar & Category Filter */}
        <div className="px-3 pb-2 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search chat history..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap transition ${
                categoryFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              All
            </button>
            {CHAT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap transition ${
                  categoryFilter === cat.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Conversations History List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-1 py-1">
          {filtered.length === 0 ? (
            <div className="text-center py-8 px-4 text-xs text-slate-400">
              {search ? 'No matching conversations found' : 'No conversations yet. Start chatting!'}
            </div>
          ) : (
            filtered.map((conv) => {
              const isActive = conv._id === activeId;
              const isEditing = editingId === conv._id;

              return (
                <div
                  key={conv._id}
                  onClick={() => {
                    onSelectConversation(conv._id);
                    if (window.innerWidth < 768) onClose();
                  }}
                  className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-xs font-medium transition ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0 flex-1 mr-2">
                    <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                    
                    {isEditing ? (
                      <div className="flex items-center space-x-1 flex-1" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveTitle(e, conv._id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          className="w-full px-1.5 py-0.5 text-xs bg-white dark:bg-slate-800 border border-blue-400 rounded focus:outline-none text-slate-800 dark:text-white"
                        />
                        <button
                          onClick={(e) => handleSaveTitle(e, conv._id)}
                          className="p-1 text-emerald-600 hover:text-emerald-700"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="truncate flex-1">
                        <span className="truncate block font-medium">
                          {conv.title || 'New Conversation'}
                        </span>
                        <div className="flex items-center space-x-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-400 font-normal">
                            {formatDate(conv.updatedAt || conv.createdAt)}
                          </span>
                          <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.2 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                            {conv.category || 'general'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions: Edit Title & Delete */}
                  {!isEditing && (
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => startEditing(e, conv)}
                        className="p-1 rounded text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                        title="Rename conversation"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this conversation?')) {
                            onDeleteConversation(conv._id);
                          }
                        }}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                        title="Delete conversation"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>AI Chatbot v1.0</span>
          </div>
          <span>MongoDB + Sockets</span>
        </div>
      </aside>
    </>
  );
}
