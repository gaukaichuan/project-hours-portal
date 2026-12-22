'use client';
import { useState, useEffect } from 'react';

export default function EmployeesPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [disciplines, setDisciplines] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [f, setF] = useState({ name: '', email: '', department: '', disciplineId: '' });

  useEffect(() => {
    Promise.all([
      fetch('/api/employees').then(r => r.json()),
      fetch('/api/disciplines').then(r => r.json()),
    ]).then(([emp, disc]) => {
      console.log('Employees:', emp);
      console.log('Disciplines:', disc);
      setRows(Array.isArray(emp) ? emp : []);
      setDisciplines(Array.isArray(disc) ? disc : []);
    }).catch(err => console.error('Fetch error:', err));
  }, []);

  const openNew = () => { setEditingId(null); setF({ name: '', email: '', department: '', disciplineId: '' }); setShowForm(true); };
  
  const openEdit = (r: any) => { 
    setEditingId(r.id); 
    setF({ name: r.name, email: r.email, department: r.department, disciplineId: r.disciplineId || '' }); 
    setShowForm(true); 
  };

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
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold">Employees</h1>
          <p className="text-slate-500 text-sm">Team members and their disciplines.</p>
        </div>
        <button onClick={openNew} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800">+ New Employee</button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit Employee' : 'Add New Employee'}</h3>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Name *</label>
              <input required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Email *</label>
              <input type="email" required className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Department</label>
              <input className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1" value={f.department} onChange={e => setF({ ...f, department: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Discipline</label>
              <select className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1 bg-white" value={f.disciplineId} onChange={e => setF({ ...f, disciplineId: e.target.value })}>
                <option value="">— Select Discipline —</option>
                {disciplines.map(d => (
                  <option key={d.id} value={d.id}>{d.title} ({d.code})</option>
                ))}
              </select>
              {disciplines.length === 0 && <p className="text-xs text-rose-600 mt-1">⚠️ No disciplines found. Add them in Deals Tracker first.</p>}
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm">Cancel</button>
              <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">💾 Save</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              {['Name', 'Email', 'Department', 'Discipline', 'Actions'].map(h => (
                <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500">No employees yet.</td></tr>
            ) : (
              rows.map(r => (
                <tr key={r.id} className="hover:bg-blue-50">
                  <td className="px-6 py-4 text-sm font-semibold">{r.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{r.email}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{r.department || '-'}</td>
                  <td className="px-6 py-4 text-sm">
                    {r.discipline ? (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200">{r.discipline.title}</span>
                    ) : <span className="text-slate-400">—</span>}
                  </td>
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
