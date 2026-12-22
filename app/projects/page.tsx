'use client';
import { useState, useEffect } from 'react';

export default function ProjectsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [f, setF] = useState({ code: '', name: '', customer: '', tasks: '' });

  useEffect(() => { fetch('/api/projects').then(r => r.json()).then(setRows); }, []);
  const openNew = () => { setEditingId(null); setF({ code: '', name: '', customer: '', tasks: '' }); setShowForm(true); };
  const openEdit = (r: any) => { setEditingId(r.id); setF({ code: r.code, name: r.name, customer: r.customer, tasks: (r.tasks || []).map((t: any) => t.name).join('\n') }); setShowForm(true); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...f, tasks: f.tasks.split('\n').map(s => s.trim()).filter(Boolean) };
    if (editingId) { const res = await fetch(`/api/projects/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); const u = await res.json(); setRows(rows.map(r => r.id === u.id ? u : r)); }
    else { const res = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); setRows([await res.json(), ...rows]); }
    setShowForm(false);
  };
  const del = async (id: string) => { if (!confirm('Delete project?')) return; await fetch(`/api/projects/${id}`, { method: 'DELETE' }); setRows(rows.filter(r => r.id !== id)); };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end"><div><h1 className="text-2xl font-bold">Projects</h1><p className="text-slate-500 text-sm">Codes used in timesheets.</p></div><button onClick={openNew} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800">+ New Project</button></div>
      {showForm && (
        <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="text-xs font-semibold text-slate-500 uppercase">Code *</label><input required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-mono" value={f.code} onChange={e => setF({ ...f, code: e.target.value.toUpperCase() })} placeholder="e.g. WEB-001" /></div>
          <div><label className="text-xs font-semibold text-slate-500 uppercase">Name *</label><input required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="text-xs font-semibold text-slate-500 uppercase">Customer</label><input className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.customer} onChange={e => setF({ ...f, customer: e.target.value })} /></div>
          <div className="md:col-span-2"><label className="text-xs font-semibold text-slate-500 uppercase">Tasks (one per line)</label><textarea rows={4} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm resize-none" value={f.tasks} onChange={e => setF({ ...f, tasks: e.target.value })} placeholder={'Wireframing\nUI Design'} /></div>
          <div className="md:col-span-2 flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm">Cancel</button><button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">💾 Save</button></div>
        </form>
      )}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50"><tr>{['Code', 'Name', 'Customer', 'Tasks', 'Actions'].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500">No projects.</td></tr> : rows.map(r => (
              <tr key={r.id} className="hover:bg-blue-50">
                <td className="px-6 py-4 text-sm font-mono font-bold">{r.code}</td><td className="px-6 py-4 text-sm font-semibold">{r.name}</td><td className="px-6 py-4 text-sm text-slate-600">{r.customer || '-'}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{(r.tasks || []).map((t: any) => t.name).join(', ') || '-'}</td>
                <td className="px-6 py-4"><div className="flex gap-2"><button onClick={() => openEdit(r)} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold">✏️</button><button onClick={() => del(r.id)} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-semibold">🗑️</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
