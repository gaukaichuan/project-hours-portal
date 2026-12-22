'use client';
import { useState, useEffect } from 'react';

export default function EmployeesPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [disciplines, setDisciplines] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [f, setF] = useState({ name: '', email: '', department: '', hourlyRate: '', disciplineId: '' });

  useEffect(() => {
    Promise.all([
      fetch('/api/employees').then(r => r.json()),
      fetch('/api/disciplines').then(r => r.json()),
    ]).then(([emp, disc]) => { setRows(emp); setDisciplines(disc); });
  }, []);

  const openNew = () => { setEditingId(null); setF({ name: '', email: '', department: '', hourlyRate: '', disciplineId: '' }); setShowForm(true); };
  const openEdit = (r: any) => { setEditingId(r.id); setF({ name: r.name, email: r.email, department: r.department, hourlyRate: String(r.hourlyRate), disciplineId: r.disciplineId || '' }); setShowForm(true); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const res = await fetch(`/api/employees/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const u = await res.json(); setRows(rows.map(r => (r.id === u.id ? u : r)));
    } else {
      const res = await fetch('/api/employees', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      setRows([await res.json(), ...rows]);
    }
    setShowForm(false);
  };

  const del = async (id: string) => { if (!confirm('Delete?')) return; await fetch(`/api/employees/${id}`, { method: 'DELETE' }); setRows(rows.filter(r => r.id !== id)); };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-700 to-cyan-800 p-6 shadow-xl">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
        <div className="relative flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-4xl">👥</span> Employees</h1>
            <p className="text-emerald-100 text-sm mt-1">Team members, rates & disciplines.</p>
          </div>
          <button onClick={openNew} className="px-6 py-3 bg-white text-emerald-700 rounded-xl text-sm font-bold hover:bg-emerald-50 transition-all hover:scale-105 shadow-lg flex items-center gap-2">
            <span className="text-xl">+</span> New Employee
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border-2 border-emerald-100 shadow-xl p-6 animate-in slide-in-from-top-4 duration-300">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><span className="w-1 h-5 bg-emerald-500 rounded-full"></span> {editingId ? 'Edit Employee' : 'Add New Employee'}</h3>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Name *</label>
              <input required className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm mt-1 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 transition-all" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email *</label>
              <input type="email" required className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm mt-1 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 transition-all" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Department</label>
              <input className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm mt-1 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 transition-all" value={f.department} onChange={e => setF({ ...f, department: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hourly Rate (RM)</label>
              <input type="number" step="0.01" className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm mt-1 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 transition-all" value={f.hourlyRate} onChange={e => setF({ ...f, hourlyRate: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Discipline</label>
              <select className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm mt-1 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 transition-all bg-white" value={f.disciplineId} onChange={e => setF({ ...f, disciplineId: e.target.value })}>
                <option value="">— Select Discipline —</option>
                {disciplines.map(d => <option key={d.id} value={d.id}>{d.title} ({d.code})</option>)}
              </select>
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors">Cancel</button>
              <button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg text-sm font-bold hover:from-emerald-700 hover:to-teal-700 transition-all hover:scale-105 shadow-lg">💾 Save Employee</button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-gradient-to-b from-slate-50 to-slate-100">
              <tr>
                {['Name', 'Email', 'Department', 'Discipline', 'Rate', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3"><div className="text-5xl">👤</div><p className="text-slate-400 text-lg font-medium">No employees yet</p></div>
                </td></tr>
              ) : (
                rows.map(r => (
                  <tr key={r.id} className="hover:bg-emerald-50/50 transition-all group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold shadow-md">
                          {r.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-800">{r.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{r.email}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{r.department || '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      {r.discipline ? (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-sm">{r.discipline.title}</span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-800">RM {Number(r.hourlyRate).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(r)} className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center transition-all hover:scale-110">✏️</button>
                        <button onClick={() => del(r.id)} className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition-all hover:scale-110">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
