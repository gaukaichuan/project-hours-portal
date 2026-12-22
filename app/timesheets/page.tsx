'use client';
import { useState, useEffect } from 'react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pad = (n: number) => String(n).padStart(2, '0');
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const getMonday = (d: Date) => { const c = new Date(d); const day = (c.getDay() + 6) % 7; c.setDate(c.getDate() - day); c.setHours(0, 0, 0, 0); return c; };

export default function TimesheetsPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [employeeId, setEmployeeId] = useState('');
  const [weekStart, setWeekStart] = useState(getMonday(new Date()));
  const [rows, setRows] = useState<any[]>([]);
  const [status, setStatus] = useState('DRAFT');
  const [newRow, setNewRow] = useState({ projectId: '', taskId: '' });

  useEffect(() => {
    Promise.all([
      fetch('/api/employees').then(r => r.json()),
      fetch('/api/projects').then(r => r.json()),
    ]).then(([emp, proj]) => {
      console.log('Employees:', emp);
      console.log('Projects:', proj);
      setEmployees(Array.isArray(emp) ? emp : []);
      setProjects(Array.isArray(proj) ? proj : []);
      if (emp && emp.length) setEmployeeId(emp[0].id);
    }).catch(err => console.error('Fetch error:', err));
  }, []);

  const loadWeek = async (empId: string, ws: Date) => {
    if (!empId) return;
    const res = await fetch(`/api/timesheets?employeeId=${empId}&weekStart=${isoDate(ws)}`);
    const ts = await res.json();
    setStatus(ts?.status || 'DRAFT');
    const map: Record<string, any> = {};
    (ts?.entries || []).forEach((e: any) => {
      const key = `${e.projectId}_${e.taskId || ''}`;
      if (!map[key]) map[key] = { projectId: e.projectId, taskId: e.taskId || '', cells: {} };
      map[key].cells[isoDate(new Date(e.date))] = Number(e.hours);
    });
    setRows(Object.values(map));
  };

  useEffect(() => { if (employeeId) loadWeek(employeeId, weekStart); }, [employeeId, weekStart]);

  const dayDates = DAYS.map((_, i) => { const d = new Date(weekStart); d.setDate(d.getDate() + i); return isoDate(d); });

  const addRow = () => {
    if (!newRow.projectId) return;
    setRows([...rows, { projectId: newRow.projectId, taskId: newRow.taskId, cells: {} }]);
    setNewRow({ projectId: '', taskId: '' });
  };

  const removeRow = (i: number) => setRows(rows.filter((_, idx) => idx !== i));
  
  const setCell = (i: number, day: string, val: string) => {
    const copy = [...rows];
    copy[i] = { ...copy[i], cells: { ...copy[i].cells, [day]: val === '' ? undefined : Number(val) } };
    setRows(copy);
  };

  const save = async (newStatus: string) => {
    const entries: any[] = [];
    rows.forEach(r => dayDates.forEach(d => { const h = r.cells[d]; if (h && Number(h) > 0) entries.push({ projectId: r.projectId, taskId: r.taskId || null, date: d, hours: Number(h) }); }));
    await fetch('/api/timesheets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employeeId, weekStart: isoDate(weekStart), status: newStatus, entries }) });
    setStatus(newStatus);
    alert(newStatus === 'SUBMITTED' ? '✅ Submitted!' : '💾 Draft saved.');
  };

  const projName = (id: string) => projects.find(p => p.id === id)?.code || '?';
  const rowTotal = (r: any) => dayDates.reduce((s, d) => s + (Number(r.cells[d]) || 0), 0);
  const grandTotal = rows.reduce((s, r) => s + rowTotal(r), 0);
  const locked = status !== 'DRAFT';

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-xl">
        <h1 className="text-3xl font-bold flex items-center gap-3"><span className="text-4xl">⏱️</span> My Timesheet</h1>
        <p className="text-blue-100 text-sm mt-1">Log hours per project, per day.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center gap-4">
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase mr-2">Employee</label>
          <select className="border border-slate-300 rounded-lg px-3 py-2 text-sm" value={employeeId} onChange={e => setEmployeeId(e.target.value)}>
            {employees.length === 0 && <option value="">No employees</option>}
            {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${status === 'DRAFT' ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-700'}`}>{status}</span>
        {!locked && (
          <div className="ml-auto flex gap-2">
            <button onClick={() => save('DRAFT')} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg text-sm font-semibold hover:bg-slate-300">💾 Save Draft</button>
            <button onClick={() => save('SUBMITTED')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">📤 Submit</button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase min-w-[160px]">Project</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase min-w-[160px]">Task</th>
              {DAYS.map((d, i) => <th key={d} className="px-2 py-3 text-center text-xs font-semibold text-slate-500 uppercase w-16">{d}<br /><span className="text-slate-400 font-normal">{new Date(dayDates[i]).getDate()}</span></th>)}
              <th className="px-3 py-3 text-right text-xs font-semibold text-slate-700 uppercase w-16">Total</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, i) => (
              <tr key={i} className="hover:bg-blue-50/40">
                <td className="px-4 py-2 font-semibold">{projName(r.projectId)}</td>
                <td className="px-4 py-2 text-slate-600">{r.taskId ? (projects.find(p => p.id === r.projectId)?.tasks.find((t: any) => t.id === r.taskId)?.name) : '—'}</td>
                {dayDates.map(d => <td key={d} className="px-1 py-1"><input type="number" min="0" max="24" step="0.5" disabled={locked} className="w-14 border border-slate-200 rounded px-1 py-1 text-center text-sm disabled:bg-slate-100" value={r.cells[d] ?? ''} onChange={e => setCell(i, d, e.target.value)} /></td>)}
                <td className="px-3 py-2 text-right font-bold">{rowTotal(r)}</td>
                <td className="px-2 py-2">{!locked && <button onClick={() => removeRow(i)} className="text-red-400 hover:text-red-600">✕</button>}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={11} className="px-6 py-8 text-center text-slate-400">Add a project row below to start logging hours.</td></tr>}
          </tbody>
          <tfoot className="bg-slate-50">
            <tr>
              <td colSpan={2} className="px-4 py-2 text-xs font-bold text-slate-500 uppercase">Daily Total</td>
              {dayDates.map(d => <td key={d} className="px-2 py-2 text-center font-bold">{rows.reduce((s, r) => s + (Number(r.cells[d]) || 0), 0)}</td>)}
              <td className="px-3 py-2 text-right font-bold text-blue-600">{grandTotal}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {!locked && (
        <div className="bg-emerald-50 rounded-xl border-2 border-dashed border-emerald-300 p-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-bold text-emerald-700 uppercase block mb-2">📁 Project</label>
              <select className="w-full border-2 border-emerald-200 rounded-lg px-4 py-3 text-sm font-medium bg-white" value={newRow.projectId} onChange={e => setNewRow({ projectId: e.target.value, taskId: '' })}>
                <option value="">Select a project...</option>
                {projects.length === 0 && <option disabled>No projects available</option>}
                {projects.map(p => <option key={p.id} value={p.id}>{p.code} · {p.name}</option>)}
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-bold text-emerald-700 uppercase block mb-2">🎯 Task</label>
              <select className="w-full border-2 border-emerald-200 rounded-lg px-4 py-3 text-sm font-medium bg-white" value={newRow.taskId} onChange={e => setNewRow({ ...newRow, taskId: e.target.value })}>
                <option value="">— Select task —</option>
                {(projects.find(p => p.id === newRow.projectId)?.tasks || []).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <button onClick={addRow} className="px-8 py-3 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 flex items-center gap-2">
              <span className="text-xl">+</span> Add Row
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
