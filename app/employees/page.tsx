'use client';
import { useState, useEffect } from 'react';

export default function EmployeesPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [f, setF] = useState({ name: '', email: '', department: '', hourlyRate: '' });

  useEffect(() => { fetch('/api/employees').then(r => r.json()).then(setRows); }, []);
  const openNew = () => { setEditingId(null); setF({ name: '', email: '', department: '', hourlyRate: '' }); setShowForm(true); };
  const openEdit = (r: any) => { setEditingId(r.id); setF({ name: r.name, email: r.email, department: r.department, hourlyRate: String(r.hourlyRate) }); setShowForm(true); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) { const res = await fetch(`/api/employees/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) }); const u = await res.json(); setRows(rows.map(r => r.id === u.id ? u : r)); }
    else { const res = await fetch('/api/employees', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) }); setRows([await res.json(), ...rows]); }
    setShowForm(false);
  };
  const del = async (id: string) => { if (!confirm('Delete?')) return; await fetch(`/api/employees/${id}`, { method: 'DELETE' }); setRows(rows.filter(r => r.id !== id)); };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end"><div><h1 className="text-2xl font-bold">Employees</h1><p className="text-slate-500 text-sm">Team members & rates.</p></div><button onClick={openNew} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800">+ New Employee</button></div>
      {showForm && (
        <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div><label className="text-xs font-semibold text-slate-500 uppercase">Name *</label><input required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="text-xs font-semibold text-slate-500 uppercase">Email *</label><input type="email" required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="text-xs font-semibold text-slate-500 uppercase">Department</label><input className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.department} onChange={e => setF({ ...f, department: e.target.value })} /></div>
          <div><label className="text-xs font-semibold text-slate-500 uppercase">Hourly Rate</label><input type="number" step="0.01" className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.hourlyRate} onChange={e => setF({ ...f, hourlyRate: e.target.value })} /></div>
          <div className="md:col-span-4 flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm">Cancel</button><button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">💾 Save</button></div>
        </form>
      )}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50"><tr>{['Name', 'Email', 'Department', 'Rate', 'Actions'].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500">No employees.</td></tr> : rows.map(r => (
              <tr key={r.id} className="hover:bg-blue-50">
                <td className="px-6 py-4 text-sm font-semibold">{r.name}</td><td className="px-6 py-4 text-sm text-slate-600">{r.email}</td><td className="px-6 py-4 text-sm text-slate-600">{r.department || '-'}</td><td className="px-6 py-4 text-sm">RM {Number(r.hourlyRate).toLocaleString()}</td>
                <td className="px-6 py-4"><div className="flex gap-2"><button onClick={() => openEdit(r)} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold">✏️</button><button onClick={() => del(r.id)} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-semibold">🗑️</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
