'use client';
import { useState, useEffect, useRef } from 'react';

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
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [activeRow, setActiveRow] = useState<number | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    Promise.all([fetch('/api/employees').then(r => r.json()), fetch('/api/projects').then(r => r.json())]).then(([emp, proj]) => {
      setEmployees(emp); setProjects(proj); if (emp.length) setEmployeeId(emp[0].id);
    });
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
    setActiveRow(rows.length);
  };

  const removeRow = (i: number) => setRows(rows.filter((_, idx) => idx !== i));
  
  const setCell = (i: number, day: string, val: string) => {
    const copy = [...rows];
    copy[i] = { ...copy[i], cells: { ...copy[i].cells, [day]: val === '' ? undefined : Number(val) } };
    setRows(copy);
    setSaveStatus('idle');
  };

  const save = async (newStatus: string) => {
    setSaveStatus('saving');
    const entries: any[] = [];
    rows.forEach(r => dayDates.forEach(d => { const h = r.cells[d]; if (h && Number(h) > 0) entries.push({ projectId: r.projectId, taskId: r.taskId || null, date: d, hours: Number(h) }); }));
    await fetch('/api/timesheets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employeeId, weekStart: isoDate(weekStart), status: newStatus, entries }) });
    setStatus(newStatus);
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const projName = (id: string) => projects.find(p => p.id === id)?.code || '?';
  const projColor = (id: string) => {
    const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-violet-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'];
    const idx = projects.findIndex(p => p.id === id) % colors.length;
    return colors[idx] || 'bg-slate-500';
  };
  const rowTotal = (r: any) => dayDates.reduce((s, d) => s + (Number(r.cells[d]) || 0), 0);
  const grandTotal = rows.reduce((s, r) => s + rowTotal(r), 0);
  const locked = status !== 'DRAFT';
  const currentEmp = employees.find(e => e.id === employeeId);

  const getCellColor = (hours: number) => {
    if (!hours) return 'bg-white';
    if (hours > 8) return 'bg-rose-50 border-rose-200';
    if (hours > 0) return 'bg-emerald-50 border-emerald-200';
    return 'bg-white';
  };

  const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number, dayIndex: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextDay = dayIndex + 1;
      if (nextDay < dayDates.length) {
        const nextId = `cell-${rowIndex}-${nextDay}`;
        inputRefs.current[nextId]?.focus();
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header with gradient */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-6 shadow-xl">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
        <div className="relative flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <span className="text-4xl">⏱️</span>
              My Timesheet
            </h1>
            <p className="text-blue-100 text-sm mt-1">Log hours per project, per day. Track your work efficiently.</p>
          </div>
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-2 border border-white/20">
            <button onClick={() => setWeekStart(new Date(weekStart.getTime() - 7 * 86400000))} className="w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all hover:scale-110">◀</button>
            <div className="px-4 py-2 bg-white rounded-lg text-slate-900 font-bold min-w-[160px] text-center shadow-lg">
              Week of {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
            <button onClick={() => setWeekStart(new Date(weekStart.getTime() + 7 * 86400000))} className="w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all hover:scale-110">▶</button>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Employee</label>
          <select className="border border-slate-300 rounded-lg px-4 py-2.5 text-sm font-medium hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" value={employeeId} onChange={e => setEmployeeId(e.target.value)}>
            {employees.map(e => <option key={e.id} value={e.id}>{e.name} {e.discipline ? `(${e.discipline.title})` : ''}</option>)}
          </select>
          {currentEmp?.discipline && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg animate-pulse">
              🎯 {currentEmp.discipline.title}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span className={`px-4 py-2 rounded-full text-xs font-bold shadow-lg ${status === 'DRAFT' ? 'bg-slate-100 text-slate-600' : status === 'SUBMITTED' ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white' : status === 'APPROVED' ? 'bg-gradient-to-r from-emerald-400 to-green-600 text-white' : 'bg-gradient-to-r from-rose-400 to-red-600 text-white'}`}>
            {status === 'DRAFT' && '📝'} {status === 'SUBMITTED' && '⏳'} {status === 'APPROVED' && '✅'} {status === 'REJECTED' && '❌'} {status}
          </span>
          {!locked && (
            <div className="flex gap-2">
              <button onClick={() => save('DRAFT')} className="px-5 py-2.5 bg-slate-100 text-slate-800 rounded-lg text-sm font-semibold hover:bg-slate-200 transition-all hover:scale-105 flex items-center gap-2">
                {saveStatus === 'saving' ? '⏳' : saveStatus === 'saved' ? '✅' : '💾'} {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved!' : 'Save Draft'}
              </button>
              <button onClick={() => save('SUBMITTED')} className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg text-sm font-semibold hover:from-blue-700 hover:to-blue-800 transition-all hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2">
                📤 Submit
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gradient-to-b from-slate-50 to-slate-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider min-w-[180px]">Project</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider min-w-[160px]">Task</th>
                {DAYS.map((d, i) => (
                  <th key={d} className={`px-3 py-4 text-center text-xs font-bold uppercase w-20 transition-all ${hoveredDay === dayDates[i] ? 'bg-blue-100 text-blue-700' : 'text-slate-600'}`}
                    onMouseEnter={() => setHoveredDay(dayDates[i])} onMouseLeave={() => setHoveredDay(null)}>
                    <div className="flex flex-col items-center gap-1">
                      <span>{d}</span>
                      <span className="text-[10px] font-normal text-slate-400">{new Date(dayDates[i]).getDate()}</span>
                    </div>
                  </th>
                ))}
                <th className="px-4 py-4 text-right text-xs font-bold text-slate-700 uppercase w-20">Total</th>
                <th className="w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, i) => (
                <tr key={i} className={`hover:bg-blue-50/50 transition-all ${activeRow === i ? 'bg-blue-50/30' : ''}`} onMouseEnter={() => setActiveRow(i)} onMouseLeave={() => setActiveRow(null)}>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-1 h-8 rounded-full ${projColor(r.projectId)}`}></div>
                      <span className="font-bold text-slate-800">{projName(r.projectId)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-slate-600">
                    {r.taskId ? (
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs">{projects.find(p => p.id === r.projectId)?.tasks.find((t: any) => t.id === r.taskId)?.name}</span>
                    ) : <span className="text-slate-400 text-xs">—</span>}
                  </td>
                  {dayDates.map((d, di) => {
                    const hours = r.cells[d];
                    return (
                      <td key={d} className="px-2 py-2">
                        <input
                          ref={el => { inputRefs.current[`cell-${i}-${di}`] = el; }}
                          type="number"
                          min="0"
                          max="24"
                          step="0.5"
                          disabled={locked}
                          className={`w-full border rounded-lg px-2 py-2 text-center text-sm font-medium transition-all focus:ring-2 focus:ring-blue-400 focus:border-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed ${getCellColor(hours)} ${hoveredDay === d ? 'ring-2 ring-blue-300' : ''}`}
                          value={hours ?? ''}
                          onChange={e => setCell(i, d, e.target.value)}
                          onKeyDown={e => handleKeyDown(e, i, di)}
                          placeholder="0"
                        />
                      </td>
                    );
                  })}
                  <td className="px-4 py-3 text-right">
                    <span className={`font-bold text-lg ${rowTotal(r) > 40 ? 'text-rose-600' : rowTotal(r) > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {rowTotal(r)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {!locked && (
                      <button onClick={() => removeRow(i)} className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 hover:text-rose-700 transition-all hover:scale-110 flex items-center justify-center">
                        ✕
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="text-6xl">📋</div>
                      <p className="text-slate-400 text-lg font-medium">No projects added yet</p>
                      <p className="text-slate-300 text-sm">Use the form below to add your first project row</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot className="bg-gradient-to-b from-slate-50 to-slate-100 border-t-2 border-slate-200">
              <tr>
                <td colSpan={2} className="px-6 py-4 text-xs font-bold text-slate-600 uppercase tracking-wider">Daily Total</td>
                {dayDates.map(d => {
                  const total = rows.reduce((s, r) => s + (Number(r.cells[d]) || 0), 0);
                  return (
                    <td key={d} className="px-3 py-4 text-center">
                      <span className={`font-bold text-lg ${total > 8 ? 'text-rose-600' : total > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {total}
                      </span>
                    </td>
                  );
                })}
                <td className="px-4 py-4 text-right">
                  <div className="flex flex-col items-end gap-1">
                    <span className={`font-bold text-2xl ${grandTotal > 40 ? 'text-rose-600' : grandTotal > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {grandTotal}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase">hours</span>
                  </div>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Add Row Form */}
      {!locked && (
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl border-2 border-dashed border-emerald-300 p-6 hover:border-emerald-400 transition-all">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-2">📁 Project</label>
              <select className="w-full border-2 border-emerald-200 rounded-lg px-4 py-3 text-sm font-medium hover:border-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all bg-white" value={newRow.projectId} onChange={e => setNewRow({ projectId: e.target.value, taskId: '' })}>
                <option value="">Select a project…</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.code} · {p.name}</option>)}
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-2">🎯 Task</label>
              <select className="w-full border-2 border-emerald-200 rounded-lg px-4 py-3 text-sm font-medium hover:border-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all bg-white" value={newRow.taskId} onChange={e => setNewRow({ ...newRow, taskId: e.target.value })}>
                <option value="">— Select task —</option>
                {(projects.find(p => p.id === newRow.projectId)?.tasks || []).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <button onClick={addRow} className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-lg text-sm font-bold hover:from-emerald-700 hover:to-green-700 transition-all hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2">
              <span className="text-xl">+</span> Add Row
            </button>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      {rows.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon="📊" label="Total Hours" value={grandTotal} color="blue" />
          <StatCard icon="📅" label="Avg/Day" value={(grandTotal / 7).toFixed(1)} color="emerald" />
          <StatCard icon="🎯" label="Projects" value={rows.length} color="violet" />
          <StatCard icon="⏱️" label="Remaining" value={Math.max(0, 40 - grandTotal)} color="amber" />
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }: any) {
  const colors: any = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    violet: 'from-violet-500 to-violet-600',
    amber: 'from-amber-500 to-amber-600',
  };
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 hover:shadow-lg transition-all hover:scale-105">
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-2xl shadow-lg`}>
          {icon}
        </div>
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
