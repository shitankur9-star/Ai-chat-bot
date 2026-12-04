'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardHeader, CardContent } from '@/components/ui';
import { Users, MessageSquare, Hash, TrendingUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import { motion } from 'framer-motion';

interface Analytics {
  overview: {
    totalUsers: number;
    totalConversations: number;
    totalMessages: number;
    totalFeedback: number;
  };
  dailyUsers: Array<{ _id: string; count: number }>;
  dailyConversations: Array<{ _id: string; count: number }>;
  feedbackStats: Array<{ _id: string; count: number }>;
}

export default function AdminPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/chat');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user || user.role !== 'admin') return;
      try {
        const response = await api.get('/admin/analytics');
        setAnalytics(response.data.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load analytics');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, [user]);

  if (authLoading || isLoading) {
    return (
      <MainLayout>
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-text-muted mt-1">Platform analytics and overview</p>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500"
          >
            {error}
          </motion.div>
        )}

        {analytics && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Users', value: analytics.overview.totalUsers, icon: Users, color: 'text-blue-500' },
                { label: 'Conversations', value: analytics.overview.totalConversations, icon: MessageSquare, color: 'text-green-500' },
                { label: 'Messages', value: analytics.overview.totalMessages, icon: Hash, color: 'text-purple-500' },
                { label: 'Feedback', value: analytics.overview.totalFeedback, icon: TrendingUp, color: 'text-orange-500' },
              ].map((stat) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="card p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-text-muted">{stat.label}</p>
                      <p className="text-3xl font-bold text-foreground mt-1">{stat.value.toLocaleString()}</p>
                    </div>
                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', stat.color + '/10')}>
                      <stat.icon className={cn('w-6 h-6', stat.color)} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold">Daily User Registrations (7 days)</h2>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-end gap-2">
                    {analytics.dailyUsers.map((day, index) => (
                      <motion.div
                        key={day._id}
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max((day.count / Math.max(...analytics.dailyUsers.map(d => d.count), 1)) * 100, 4)}%` }}
                        transition={{ delay: index * 0.05 }}
                        className="flex-1 bg-primary rounded-t transition-all hover:bg-primary-hover"
                        style={{ minHeight: '4px' }}
                        title={`${day._id}: ${day.count} users`}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold">Daily Conversations (7 days)</h2>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-end gap-2">
                    {analytics.dailyConversations.map((day, index) => (
                      <motion.div
                        key={day._id}
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max((day.count / Math.max(...analytics.dailyConversations.map(d => d.count), 1)) * 100, 4)}%` }}
                        transition={{ delay: index * 0.05 }}
                        className="flex-1 bg-green-500 rounded-t transition-all hover:bg-green-600"
                        style={{ minHeight: '4px' }}
                        title={`${day._id}: ${day.count} conversations`}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Feedback Distribution</h2>
              </CardHeader>
              <CardContent>
                <div className="flex gap-8">
                  {analytics.feedbackStats.map((stat) => (
                    <motion.div
                      key={stat._id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center"
                    >
                      <div className={cn(
                        'w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold',
                        stat._id === 'positive' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      )}>
                        {stat.count}
                      </div>
                      <p className="mt-2 capitalize text-text-muted">{stat._id}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </MainLayout>
  );
}