'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Sun, Moon, Monitor, Bell, User, ChevronDown, LogOut } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui';

interface HeaderProps {
  onMenuClick: () => void;
  isSidebarCollapsed: boolean;
}

export function Header({ onMenuClick, isSidebarCollapsed }: HeaderProps) {
  const pathname = usePathname();
  const { user, logout, updateProfile } = useAuth();
  const [theme, setTheme] = React.useState<'light' | 'dark' | 'system'>('system');
  const [showUserMenu, setShowUserMenu] = React.useState(false);

  React.useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    if (user) {
      updateProfile({ theme: newTheme });
    }
  };

  return (
    <header className={cn(
      'fixed top-0 right-0 z-30 h-16 bg-surface/80 backdrop-blur-sm border-b border-border',
      'flex items-center justify-between px-4',
      'transition-all duration-300',
      isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-72'
    )}>
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onMenuClick}
          className="lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </Button>

        {!isSidebarCollapsed && (
          <Link href="/chat" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.514 15.782 3 14.189 3 12a9 9 0 019-9h2.25a4.5 4.5 0 010 9H6.75a2.25 2.25 0 000 4.5H21a9 9 0 01-3.75 8.25" />
              </svg>
            </div>
            <span className="font-semibold text-lg text-foreground hidden sm:block">AI Chat Bot</span>
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-1 bg-surface rounded-lg border border-border p-1">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <Button
              key={t}
              variant={theme === t ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => handleThemeChange(t)}
              className="px-2 py-1.5"
              aria-label={t}
              aria-pressed={theme === t}
            >
              {t === 'light' && <Sun className="w-4 h-4" />}
              {t === 'dark' && <Moon className="w-4 h-4" />}
              {t === 'system' && <Monitor className="w-4 h-4" />}
            </Button>
          ))}
        </div>

        {user && (
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="gap-2"
              aria-expanded={showUserMenu}
              aria-haspopup="true"
            >
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-medium text-sm">
                {getInitials(user.name)}
              </div>
              <span className="hidden md:block text-sm font-medium text-foreground">{user.name}</span>
              <ChevronDown className="w-4 h-4 text-text-muted" />
            </Button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-lg shadow-lg py-1 z-50"
                >
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-sm font-medium text-foreground">{user.name}</p>
                    <p className="text-xs text-text-muted truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-surface-hover"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-surface-hover"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <Bell className="w-4 h-4" />
                    Notifications
                  </Link>
                  <hr className="my-1 border-border" />
                  <button
                    onClick={() => { logout(); setShowUserMenu(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-surface-hover"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </header>
  );
}

import { motion, AnimatePresence } from 'framer-motion';