
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './auth-context';
import { User } from '@/lib/types';
import { Shield, User as UserIcon } from 'lucide-react';

export default function LoginPage() {
  const [users, setUsers] = useState<(User & { tenants: { name: string } | null })[]>([]);
  const { login } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setUsers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleLogin = (user: User & { tenants: { name: string } | null }) => {
    login(user);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4 font-sans">
      <div className="max-w-lg w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold mb-3 tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Tenant Finance
          </h1>
          <p className="text-gray-400">Select a user profile to access the dashboard</p>
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
        ) : (
          <div className="space-y-3">
            {users.map(user => (
              <button
                key={user.id}
                onClick={() => handleLogin(user)}
                className="w-full bg-gray-900/50 hover:bg-gray-800 p-4 rounded-xl flex items-center justify-between transition-all duration-200 border border-gray-800 hover:border-indigo-500/50 group backdrop-blur-sm"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full ${user.role === 'admin' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'} group-hover:scale-110 transition-transform`}>
                    {user.role === 'admin' ? <Shield size={18} /> : <UserIcon size={18} />}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-gray-200 group-hover:text-white transition-colors">{user.email}</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider font-medium mt-0.5">
                      {user.tenants?.name || 'Unknown Tenant'} • {user.role}
                    </div>
                  </div>
                </div>
                <div className="text-gray-600 group-hover:text-indigo-400 transition-colors">
                  →
                </div>
              </button>
            ))}

            {users.length === 0 && (
              <div className="text-center text-gray-500 p-8 border border-dashed border-gray-800 rounded-xl">
                No users found. Please insure your database is seeded.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
