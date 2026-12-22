'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function UsersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'USER', employeeId: '' });

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if ((session?.user as any)?.role !== 'ADMIN' && status === 'authenticated') router.push('/');
  }, [session, status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      Promise.all([
        fetch('/api/admin/users').then(r => r.json()),
        fetch('/api/employees').then(r => r.json()),
      ]).then(([u, e]) => { setUsers(u); setEmployees(e); });
    }
  }, [status]);

  const openNew = () => { setEditingId(null); setF({ name: '', email: '', password: '', role: 'USER', employeeId: '' }); setShowForm(true); };
  const openEdit = (u: any) => { setEditingId(u.id); setF({ name: u.name || '', email: u.email || '', password: '', role: u.role, employeeId: u.employee?.id || '' }); setShowForm(true); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await fetch(`/api/admin/users/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    } else {
      await fetch('/api/admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    }
    const u = await fetch('/api/admin/users').then(r => r.json());
    setUsers(u);
    setShowForm(false);
  };

  const del = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    setUsers(users.filter(u => u.id !== id));
  };

  if (status === 'loading') return <p>Loading...</p>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-violet-600 to-purple-800 rounded-2xl p-6 text-white shadow-xl">
        <h1 className="text-3xl font-bold flex items-center gap-3"><span className="text-4xl">🛡️</span> User Management</h1>
        <p className="text-violet-100 text-sm mt-1">Create users and assign roles.</p>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit User' : 'New User'}</h3>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-bold text-slate-500 uppercase">Name</label><input required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="text-xs font-bold text-slate-500 uppercase">Email *</label><input type="email" required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
            <div><label className="text-xs font-bold text-slate-500 uppercase">{editingId ? 'New Password (leave blank to keep)' : 'Password *'}</label><input type="password" required={!editingId} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></div>
            <div><label className="text-xs font-bold text-slate-500 uppercase">Role</label><select className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1 bg-white" value={f.role} onChange={e => setF({ ...f, role: e.target.value })}><option value="USER">👤 User</option><option value="ADMIN">🛡️ Admin</option></select></div>
            <div className="md:col-span-2"><label className="text-xs font-bold text-slate-500 uppercase">Link to Employee (optional)</label><select className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1 bg-white" value={f.employeeId} onChange={e => setF({ ...f, employeeId: e.target.value })}><option value="">— None —</option>{employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.email})</option>)}</select></div>
            <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm">Cancel</button>
              <button type="submit" className="px-6 py-2.5 bg-violet-600 text-white rounded-lg text-sm font-semibold hover:bg-violet-700">💾 Save</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-700">All Users</h3>
          <button onClick={openNew} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800">+ New User</button>
        </div>
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50"><tr>{['Name', 'Email', 'Role', 'Employee', 'Actions'].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-violet-50/50">
                <td className="px-6 py-4 text-sm font-semibold">{u.name || '-'}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{u.email}</td>
                <td className="px-6 py-4"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${u.role === 'ADMIN' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-600'}`}>{u.role === 'ADMIN' ? '🛡️ Admin' : '👤 User'}</span></td>
                <td className="px-6 py-4 text-sm text-slate-600">{u.employee?.name || '—'}</td>
                <td className="px-6 py-4"><div className="flex gap-2"><button onClick={() => openEdit(u)} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold">✏️</button><button onClick={() => del(u.id)} className="px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-xs font-semibold">🗑️</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
