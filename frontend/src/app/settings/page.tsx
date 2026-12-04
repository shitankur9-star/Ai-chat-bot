'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button, Input, Card, CardHeader, CardContent } from '@/components/ui';
import { User, Mail, Lock, Sun, Moon, Monitor, Bell, Palette, Save, Loader2, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'security', label: 'Security', icon: Lock },
];

import { MessageSquare } from 'lucide-react';

export default function SettingsPage() {
  const { user, updateProfile, changePassword, isLoading: authLoading } = useAuth();
  const { conversations } = useChat();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    theme: user?.theme || 'system',
    displayName: user?.chatSettings?.displayName || 'AI Assistant',
    responseFormat: user?.chatSettings?.responseFormat || 'markdown',
    enterToSend: user?.chatSettings?.enterToSend ?? true,
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        theme: user.theme,
        displayName: user.chatSettings?.displayName || 'AI Assistant',
        responseFormat: user.chatSettings?.responseFormat || 'markdown',
        enterToSend: user.chatSettings?.enterToSend ?? true,
      });
    }
  }, [user]);

  const validateProfile = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    else if (formData.name.length < 2) newErrors.name = 'Name must be at least 2 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = () => {
    const newErrors: Record<string, string> = {};
    if (!passwordData.currentPassword) newErrors.currentPassword = 'Current password is required';
    if (!passwordData.newPassword) newErrors.newPassword = 'New password is required';
    else if (passwordData.newPassword.length < 8) newErrors.newPassword = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(passwordData.newPassword)) newErrors.newPassword = 'Must contain uppercase letter';
    else if (!/[a-z]/.test(passwordData.newPassword)) newErrors.newPassword = 'Must contain lowercase letter';
    else if (!/[0-9]/.test(passwordData.newPassword)) newErrors.newPassword = 'Must contain number';
    else if (!/[^A-Za-z0-9]/.test(passwordData.newPassword)) newErrors.newPassword = 'Must contain special character';
    if (passwordData.newPassword !== passwordData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateProfile()) return;

    setIsLoading(true);
    try {
      await updateProfile({
        name: formData.name,
        theme: formData.theme,
        chatSettings: {
          displayName: formData.displayName,
          responseFormat: formData.responseFormat,
          enterToSend: formData.enterToSend,
        },
      });
      toast.success('Profile updated successfully');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePassword()) return;

    setIsLoading(true);
    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to change password';
      if (message.includes('incorrect')) {
        setErrors({ currentPassword: 'Current password is incorrect' });
      } else {
        toast.error(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    setFormData((prev) => ({ ...prev, theme }));
    const root = document.documentElement;
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>
            <p className="text-text-muted mt-1">Manage your account and preferences</p>
          </div>
        </motion.div>

        <div className="card overflow-hidden">
          <div className="border-b border-border">
            <nav className="flex overflow-x-auto" aria-label="Settings tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors',
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-text-muted hover:text-foreground hover:bg-surface-hover'
                  )}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'profile' && (
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-semibold">Profile Information</h2>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      name="name"
                      label="Full Name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                      error={errors.name}
                      leftIcon={<User className="w-5 h-5" />}
                      disabled={isLoading || authLoading}
                    />
                    <Input
                      name="email"
                      type="email"
                      label="Email"
                      value={user?.email || ''}
                      leftIcon={<Mail className="w-5 h-5" />}
                      disabled
                      helperText="Email cannot be changed"
                    />
                  </CardContent>
                </Card>

                <Button type="submit" disabled={isLoading || authLoading} isLoading={isLoading}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </form>
            )}

            {activeTab === 'appearance' && (
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-semibold">Theme</h2>
                    <p className="text-text-muted text-sm">Choose your preferred color scheme</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      {(['light', 'dark', 'system'] as const).map((theme) => (
                        <button
                          key={theme}
                          type="button"
                          onClick={() => handleThemeChange(theme)}
                          className={cn(
                            'relative p-4 rounded-xl border-2 transition-all',
                            formData.theme === theme
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          )}
                        >
                          <input
                            type="radio"
                            name="theme"
                            value={theme}
                            checked={formData.theme === theme}
                            onChange={() => handleThemeChange(theme)}
                            className="sr-only"
                          />
                          <div className="flex flex-col items-center gap-2">
                            <div className={cn(
                              'w-16 h-10 rounded-lg border border-border flex items-center justify-center',
                              theme === 'light' && 'bg-white',
                              theme === 'dark' && 'bg-slate-900',
                              theme === 'system' && 'bg-gradient-to-r from-white to-slate-900'
                            )}>
                              {theme === 'light' && <Sun className="w-5 h-5 text-yellow-500" />}
                              {theme === 'dark' && <Moon className="w-5 h-5 text-blue-400" />}
                              {theme === 'system' && <Monitor className="w-5 h-5 text-text-muted" />}
                            </div>
                            <span className="text-sm font-medium text-foreground capitalize">{theme}</span>
                          </div>
                          {formData.theme === theme && (
                            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Button type="submit" disabled={isLoading || authLoading} isLoading={isLoading}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </form>
            )}

            {activeTab === 'chat' && (
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-semibold">Chat Preferences</h2>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Assistant Display Name</label>
                      <Input
                        name="displayName"
                        label=""
                        placeholder="AI Assistant"
                        value={formData.displayName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                      />
                      <p className="text-xs text-text-muted mt-1">Name shown in the chat header</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Response Format</label>
                      <div className="flex gap-4">
                        {(['markdown', 'plain'] as const).map((format) => (
                          <label key={format} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="responseFormat"
                              value={format}
                              checked={formData.responseFormat === format}
                              onChange={(e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                              className="w-4 h-4 text-primary border-border focus:ring-primary"
                            />
                            <span className="capitalize">{format}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-surface/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">Enter to Send</p>
                        <p className="text-sm text-text-muted">Press Enter to send, Shift+Enter for new line</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, enterToSend: !prev.enterToSend }))}
                        className={cn(
                          'relative w-11 h-6 rounded-full transition-colors',
                          formData.enterToSend ? 'bg-primary' : 'bg-border'
                        )}
                        role="switch"
                        aria-checked={formData.enterToSend}
                      >
                        <span className={cn(
                          'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform',
                          formData.enterToSend ? 'translate-x-5' : 'translate-x-0.5'
                        )} />
                      </button>
                    </div>
                  </CardContent>
                </Card>

                <Button type="submit" disabled={isLoading || authLoading} isLoading={isLoading}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </form>
            )}

            {activeTab === 'security' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-semibold">Change Password</h2>
                    <p className="text-text-muted text-sm">Update your password to keep your account secure</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="relative">
                      <Input
                        name="currentPassword"
                        type={showCurrentPassword ? 'text' : 'password'}
                        label="Current Password"
                        placeholder="Enter current password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                        error={errors.currentPassword}
                        leftIcon={<Lock className="w-5 h-5" />}
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            className="text-text-muted hover:text-foreground"
                          >
                            {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        }
                        disabled={isLoading || authLoading}
                      />
                    </div>

                    <div className="relative">
                      <Input
                        name="newPassword"
                        type={showNewPassword ? 'text' : 'password'}
                        label="New Password"
                        placeholder="Create new password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                        error={errors.newPassword}
                        leftIcon={<Lock className="w-5 h-5" />}
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="text-text-muted hover:text-foreground"
                          >
                            {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        }
                        disabled={isLoading || authLoading}
                      />
                    </div>

                    <div className="relative">
                      <Input
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        label="Confirm New Password"
                        placeholder="Confirm new password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                        error={errors.confirmPassword}
                        leftIcon={<Lock className="w-5 h-5" />}
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="text-text-muted hover:text-foreground"
                          >
                            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        }
                        disabled={isLoading || authLoading}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Button type="submit" disabled={isLoading || authLoading} isLoading={isLoading}>
                  Change Password
                </Button>
              </form>
            )}

            <div className="pt-6 border-t border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Danger Zone</h3>
              <Card variant="outlined">
                <CardContent className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-red-500">Delete All Conversations</p>
                    <p className="text-sm text-text-muted">Permanently delete all your chat history. This cannot be undone.</p>
                  </div>
                  <Button variant="danger" onClick={() => {}} disabled={isLoading}>
                    Delete All
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}