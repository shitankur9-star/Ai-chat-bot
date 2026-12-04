import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { Bot } from 'lucide-react';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace('/login');
      } else if (adminOnly && user?.role !== 'admin') {
        router.replace('/');
      }
    }
  }, [loading, isAuthenticated, user, adminOnly, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center animate-pulse mb-3">
          <Bot className="w-6 h-6 text-white" />
        </div>
        <p className="text-xs text-slate-400 font-medium">Loading session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (adminOnly && user?.role !== 'admin') {
    return null;
  }

  return children;
}
