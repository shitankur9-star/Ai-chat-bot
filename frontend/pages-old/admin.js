import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../components/ProtectedRoute';
import api from '../services/api';
import { 
  Users, 
  MessageSquare, 
  Bot, 
  Star, 
  Activity, 
  Server, 
  ArrowLeft, 
  RefreshCw, 
  Database,
  Cpu,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { formatDate } from '../utils/helpers';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      setRefreshing(true);
      const { data } = await api.get('/admin/analytics');
      if (data.success) {
        setAnalytics(data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load analytics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <ProtectedRoute adminOnly={true}>
      <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <Link
                href="/"
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Back to Chat"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
                  <span>Admin Panel & Analytics</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-900/60 text-blue-300 border border-blue-800">
                    Live Telemetry
                  </span>
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Monitor user engagement, AI response performance, and system health
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={fetchAnalytics}
                disabled={refreshing}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-medium text-slate-300 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
              <Link
                href="/"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition shadow-sm shadow-blue-500/20"
              >
                Open Chatbot
              </Link>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-400 text-xs font-medium">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-slate-500 text-xs">
              Loading analytics and system diagnostics...
            </div>
          ) : (
            <>
              {/* Metric Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Users */}
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 backdrop-blur shadow-sm">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Total Users</span>
                    <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {analytics?.totalUsers ?? 0}
                  </div>
                  <div className="text-[11px] text-emerald-400 flex items-center space-x-1 mt-1 font-medium">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Registered in MongoDB</span>
                  </div>
                </div>

                {/* Conversations */}
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 backdrop-blur shadow-sm">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Conversations</span>
                    <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {analytics?.totalConversations ?? 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Persistent chat sessions
                  </div>
                </div>

                {/* Messages */}
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 backdrop-blur shadow-sm">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Messages Processed</span>
                    <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                      <Bot className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {analytics?.totalMessages ?? 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {analytics?.aiMessages ?? 0} AI responses generated
                  </div>
                </div>

                {/* Average Satisfaction */}
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 backdrop-blur shadow-sm">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Avg AI Rating</span>
                    <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                      <Star className="w-4 h-4 fill-amber-400" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-white flex items-baseline space-x-1">
                    <span>{analytics?.avgRating ?? '5.0'}</span>
                    <span className="text-sm font-normal text-slate-400">/ 5.0</span>
                  </div>
                  <div className="text-[11px] text-amber-400 mt-1">
                    Based on {analytics?.ratedCount ?? 0} ratings
                  </div>
                </div>
              </div>

              {/* System Diagnostics & Architecture */}
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center space-x-2">
                  <Server className="w-4 h-4 text-blue-400" />
                  <span>System Diagnostics & Runtime Status</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/60">
                    <div className="text-slate-400 flex items-center space-x-1.5 mb-1">
                      <Database className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Database Engine</span>
                    </div>
                    <div className="font-semibold text-slate-200">
                      {analytics?.systemStatus?.database || 'MongoDB Connected'}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/60">
                    <div className="text-slate-400 flex items-center space-x-1.5 mb-1">
                      <Cpu className="w-3.5 h-3.5 text-blue-400" />
                      <span>AI Model Service</span>
                    </div>
                    <div className="font-semibold text-slate-200">
                      {analytics?.systemStatus?.aiProvider || 'OpenAI / Smart Engine'}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/60">
                    <div className="text-slate-400 flex items-center space-x-1.5 mb-1">
                      <Activity className="w-3.5 h-3.5 text-indigo-400" />
                      <span>WebSocket Server</span>
                    </div>
                    <div className="font-semibold text-slate-200">
                      Socket.io (Port 5000)
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/60">
                    <div className="text-slate-400 flex items-center space-x-1.5 mb-1">
                      <Clock className="w-3.5 h-3.5 text-purple-400" />
                      <span>Runtime & Query Cache</span>
                    </div>
                    <div className="font-semibold text-slate-200">
                      {Math.round(analytics?.systemStatus?.uptime || 120)}s active ({analytics?.systemStatus?.cacheHits ?? 0} cache hits)
                    </div>
                  </div>
                </div>
              </div>

              {/* Feedback & Satisfaction Logs Table */}
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>Recent User Feedback & AI Ratings</span>
                  </h3>
                  <span className="text-xs text-slate-400">
                    {analytics?.recentFeedbacks?.length ?? 0} entries
                  </span>
                </div>

                {!analytics?.recentFeedbacks || analytics.recentFeedbacks.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-500">
                    No feedback ratings submitted yet. Rate responses in chat to see them here!
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950/70 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">User</th>
                          <th className="py-2.5 px-3">Rating</th>
                          <th className="py-2.5 px-3">Category</th>
                          <th className="py-2.5 px-3">Comment</th>
                          <th className="py-2.5 px-3">AI Response Sample</th>
                          <th className="py-2.5 px-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {analytics.recentFeedbacks.map((f, i) => (
                          <tr key={f._id || i} className="hover:bg-slate-800/30 transition">
                            <td className="py-2.5 px-3 font-medium text-white">
                              {f.userId?.name || 'Anonymous User'}
                              <div className="text-[10px] text-slate-500">{f.userId?.email}</div>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center space-x-1 text-amber-400 font-semibold">
                                <Star className="w-3.5 h-3.5 fill-amber-400" />
                                <span>{f.rating}/5</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-900/50 text-blue-300 border border-blue-800">
                                {f.tag}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 max-w-xs truncate text-slate-300">
                              {f.comment || <span className="text-slate-600">No comment</span>}
                            </td>
                            <td className="py-2.5 px-3 max-w-xs truncate text-slate-400">
                              {f.messageId?.content ? f.messageId.content.slice(0, 50) + '...' : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                              {formatDate(f.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
