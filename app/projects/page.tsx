'use client';
import { useState, useEffect } from 'react';

export default function ProjectsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [f, setF] = useState({ code: '', name: '', customer: '', discipline: '', description: '', orderNumber: '', tasks: '' });

  useEffect(() => {
    Promise.all([
      fetch('/api/projects').then(r => r.json()),
      fetch('/api/orders').then(r => r.json()),
    ]).then(([proj, ord]) => {
      setRows(proj);
      setOrders(ord);
    });
  }, []);

  const openNew = () => {
    setEditingId(null);
    setF({ code: '', name: '', customer: '', discipline: '', description: '', orderNumber: '', tasks: '' });
    setShowForm(true);
  };

  const openEdit = (r: any) => {
    setEditingId(r.id);
    setF({
      code: r.code,
      name: r.name,
      customer: r.customer,
      discipline: r.discipline || '',
      description: r.description || '',
      orderNumber: r.orderNumber || '',
      tasks: (r.tasks || []).map((t: any) => t.name).join('\n'),
    });
    setShowForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...f, tasks: f.tasks.split('\n').map(s => s.trim()).filter(Boolean) };
    if (editingId) {
      const res = await fetch(`/api/projects/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const u = await res.json();
      setRows(rows.map(r => (r.id === u.id ? u : r)));
    } else {
      const res = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      setRows([await res.json(), ...rows]);
    }
    setShowForm(false);
  };

  const del = async (id: string) => {
    if (!confirm('Delete project?')) return;
    await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    setRows(rows.filter(r => r.id !== id));
  };

  const handleOrderSelect = (orderNumber: string) => {
    const order = orders.find(o => o.orderNumber === orderNumber);
    if (order) {
      setF({
        ...f,
        orderNumber,
        customer: order.customer?.companyName || '',
      });
    } else {
      setF({ ...f, orderNumber });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-slate-500 text-sm">Create projects and link to Orders.</p>
        </div>
        <button onClick={openNew} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800">
          + New Project
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase">Project Code *</label>
            <input required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-mono" value={f.code} onChange={e => setF({ ...f, code: e.target.value.toUpperCase() })} placeholder="e.g. PROJ-001" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase">Project Name *</label>
            <input required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase">Customer</label>
            <input className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.customer} onChange={e => setF({ ...f, customer: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase">Discipline</label>
            <input className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.discipline} onChange={e => setF({ ...f, discipline: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-500 uppercase">Link to Order Number (from Deals Tracker)</label>
            <select className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm" value={f.orderNumber} onChange={e => handleOrderSelect(e.target.value)}>
              <option value="">— Select Order (optional) —</option>
              {orders.map(o => (
                <option key={o.id} value={o.orderNumber}>
                  {o.orderNumber} — {o.customer?.companyName}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-500 uppercase">Description</label>
            <textarea rows={3} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm resize-none" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-500 uppercase">Tasks (one per line)</label>
            <textarea rows={4} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm resize-none" value={f.tasks} onChange={e => setF({ ...f, tasks: e.target.value })} placeholder={'Task 1\nTask 2'} />
          </div>
          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
              💾 Save
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              {['Code', 'Name', 'Customer', 'Discipline', 'Order #', 'Tasks', 'Actions'].map(h => (
                <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-500">No projects.</td></tr>
            ) : (
              rows.map(r => (
                <tr key={r.id} className="hover:bg-blue-50">
                  <td className="px-6 py-4 text-sm font-mono font-bold">{r.code}</td>
                  <td className="px-6 py-4 text-sm font-semibold">{r.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{r.customer || '-'}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{r.discipline || '-'}</td>
                  <td className="px-6 py-4 text-sm">
                    {r.orderNumber ? (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        {r.orderNumber}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{(r.tasks || []).map((t: any) => t.name).join(', ') || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(r)} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold">✏️</button>
                      <button onClick={() => del(r.id)} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-semibold">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
