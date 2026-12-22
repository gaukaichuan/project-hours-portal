'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LogsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if ((session?.user as any)?.role !== 'ADMIN' && status === 'authenticated') router.push('/');
  }, [session, status, router]);

  useEffect(() => {
    if (status === 'authenticated') fetch('/api/admin/logs').then(r => r.json()).then(setLogs);
  }, [status]);

  if (status === 'loading') return <p>Loading...</p>;

  const actionIcon = (a: string) => ({ LOGIN: '✅', LOGOUT: '🚪', LOGIN_FAILED: '❌', ADMIN_ACTION: '🛡️' }[a] || '📝');
  const actionColor = (a: string) => ({ LOGIN: 'bg-emerald-50 text-emerald-700', LOGOUT: 'bg-slate-100 text-slate-700', LOGIN_FAILED: 'bg-rose-50 text-rose-700', ADMIN_ACTION: 'bg-violet-50 text-violet-700' }[a] || 'bg-slate-50 text-slate-700');

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl p-6 text-white shadow-xl">
        <h1 className="text-3xl font-bold flex items-center gap-3"><span className="text-4xl">📋</span> Audit Logs</h1>
        <p className="text-slate-300 text-sm mt-1">Login activity and admin actions.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50"><tr>{['Time', 'User', 'Action', 'Details', 'IP'].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500">No logs yet.</td></tr> : logs.map(l => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm text-slate-600 font-mono">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="px-6 py-4 text-sm font-semibold">{l.user?.name || l.user?.email || 'System'}</td>
                <td className="px-6 py-4"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${actionColor(l.action)}`}>{actionIcon(l.action)} {l.action}</span></td>
                <td className="px-6 py-4 text-sm text-slate-600">{l.details || '-'}</td>
                <td className="px-6 py-4 text-sm text-slate-500 font-mono">{l.ip || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
