'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  MessageSquare,
  Search,
  History,
  Settings,
  HelpCircle,
  LogOut,
  User,
  ChevronLeft,
  ChevronRight,
  Plus,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { cn, formatRelativeTime, getInitials } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { Button } from '@/components/ui';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
  isCollapsed: boolean;
}

export function Sidebar({ isOpen, onClose, onToggleCollapse, isCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { conversations, currentConversation, fetchConversations, createConversation, selectConversation, deleteConversation, searchConversations, deleteAllConversations } = useChat();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDark(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchConversations(searchQuery);
    } else {
      fetchConversations(1);
    }
  };

  const handleNewChat = async () => {
    const conversation = await createConversation();
    await selectConversation(conversation);
    onClose();
  };

  const handleDeleteAll = async () => {
    await deleteAllConversations();
    setShowDeleteConfirm(false);
  };

  const formatConversationDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    if (date > new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7)) return 'This Week';
    return 'Older';
  };

  const groupedConversations = conversations.reduce((acc, conv) => {
    const key = formatConversationDate(conv.lastMessageAt);
    if (!acc[key]) acc[key] = [];
    acc[key].push(conv);
    return acc;
  }, {} as Record<string, typeof conversations>);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.aside
          initial={{ x: -300 }}
          animate={{ x: isOpen || !isCollapsed ? 0 : -300 }}
          exit={{ x: -300 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={cn(
            'fixed lg:relative z-50 flex flex-col h-screen bg-surface border-r border-border transition-all duration-300',
            isCollapsed ? 'w-16' : 'w-72'
          )}
        >
          <div className="flex flex-col h-full">
            <div className={cn('flex items-center justify-between p-4 border-b border-border', isCollapsed && 'justify-center')}>
              {!isCollapsed && (
                <Link href="/chat" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-semibold text-lg text-foreground">AI Chat Bot</span>
                </Link>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleCollapse}
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className={cn(isCollapsed && 'ml-auto')}
              >
                {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </Button>
            </div>

            {!isCollapsed && (
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                <Button
                  onClick={handleNewChat}
                  className="w-full justify-start"
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  New Chat
                </Button>

                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="search"
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                    aria-label="Search conversations"
                  />
                </form>

                {conversations.length === 0 && !searchQuery && (
                  <div className="py-8 text-center text-text-muted text-sm">
                    No conversations yet
                  </div>
                )}

                {Object.entries(groupedConversations).map(([date, convs]) => (
                  <div key={date} className="space-y-1">
                    <h3 className="px-3 py-1 text-xs font-medium text-text-muted uppercase tracking-wider">
                      {date}
                    </h3>
                    {convs.map((conv) => (
                      <div
                        key={conv._id}
                        className={cn(
                          'relative group',
                          currentConversation?._id === conv._id && 'bg-primary/10'
                        )}
                      >
                        <Link
                          href={`/chat/${conv._id}`}
                          onClick={() => selectConversation(conv)}
                          className={cn(
                            'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                            currentConversation?._id === conv._id
                              ? 'text-primary bg-primary/5'
                              : 'text-foreground hover:bg-surface-hover'
                          )}
                        >
                          <MessageSquare className={cn(
                            'w-5 h-5 flex-shrink-0',
                            currentConversation?._id === conv._id ? 'text-primary' : 'text-text-muted'
                          )} />
                          <span className="truncate flex-1 min-w-0">{conv.title}</span>
                        </Link>
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              deleteConversation(conv._id);
                            }}
                            aria-label="Delete conversation"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            <div className={cn('p-3 border-t border-border', isCollapsed && 'px-2')}>
              <AnimatePresence mode="wait">
                {!isCollapsed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <div className="space-y-1 mb-4">
                      <Link
                        href="/settings"
                        className={cn(
                          'sidebar-link',
                          pathname === '/settings' && 'sidebar-link-active'
                        )}
                      >
                        <Settings className="w-5 h-5" />
                        <span>Settings</span>
                      </Link>
                      <Link
                        href="/help"
                        className="sidebar-link"
                      >
                        <HelpCircle className="w-5 h-5" />
                        <span>Help & Support</span>
                      </Link>
                    </div>

                    <div className="pt-3 border-t border-border">
                      <Button
                        variant="ghost"
                        className="w-full justify-start"
                        onClick={() => logout()}
                        leftIcon={<LogOut className="w-4 h-4" />}
                      >
                        Logout
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-3">
                {user && (
                  <>
                    {!isCollapsed && (
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                        <p className="text-xs text-text-muted truncate">{user.email}</p>
                      </div>
                    )}
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-medium text-sm">
                      {getInitials(user.name)}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.aside>
      </AnimatePresence>
    </>
  );
}