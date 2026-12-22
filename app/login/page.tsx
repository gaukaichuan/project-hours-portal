'use client';
import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await signIn('credentials', { email, password, redirect: false });
    if (res?.error) {
      setError('Invalid email or password');
      setLoading(false);
    } else {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">PH</div>
          <h1 className="text-2xl font-bold text-slate-900">Project Hours</h1>
          <p className="text-slate-500 text-sm mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
          
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm mt-1 focus:ring-2 focus:ring-blue-200 focus:border-blue-500" placeholder="you@company.com" />
          </div>
          
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm mt-1 focus:ring-2 focus:ring-blue-200 focus:border-blue-500" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg py-3 font-semibold hover:from-blue-700 hover:to-indigo-800 transition-all disabled:opacity-50">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase mb-2">Default Admin Account</p>
          <p className="text-xs text-slate-600">Email: <code className="bg-white px-2 py-0.5 rounded">admin@company.com</code></p>
          <p className="text-xs text-slate-600">Password: <code className="bg-white px-2 py-0.5 rounded">admin123</code></p>
          <p className="text-xs text-rose-600 mt-2">⚠️ Change this after first login!</p>
        </div>
      </div>
    </div>
  );
}
