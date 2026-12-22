'use client';
import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => { fetch('/api/dashboard').then(r => r.json()).then(setStats); }, []);
  if (!stats) return <p className="text-slate-500">Loading…</p>;
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-slate-500 text-sm">Project hours overview.</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card icon="👥" color="blue" label="Employees" value={stats.employeeCount} />
        <Card icon="📁" color="violet" label="Projects" value={stats.projectCount} />
        <Card icon="⏱️" color="emerald" label="Hours Logged" value={stats.totalHours} />
        <Card icon="📝" color="amber" label="Pending Approval" value={stats.pendingCount} />
      </div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Hours by Project</h3>
        {stats.projectHours.length === 0 ? <p className="text-slate-400 text-sm">No hours logged yet.</p> : (
          <div className="space-y-2">
            {stats.projectHours.map((p: any) => (
              <div key={p.code}>
                <div className="flex justify-between text-xs mb-1"><span className="font-semibold">{p.code} · {p.name}</span><span className="text-slate-500">{p.hours} hrs</span></div>
                <div className="h-2 bg-slate-100 rounded-full"><div className="h-2 bg-blue-500 rounded-full" style={{ width: `${(p.hours / stats.maxProjectHours) * 100}%` }}></div></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function Card({ icon, color, label, value }: any) {
  const map: any = { blue: 'bg-blue-50 text-blue-600', violet: 'bg-violet-50 text-violet-600', emerald: 'bg-emerald-50 text-emerald-600', amber: 'bg-amber-50 text-amber-600' };
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${map[color]}`}>{icon}</div>
      <div><p className="text-xs font-semibold text-slate-500 uppercase">{label}</p><p className="text-xl font-bold">{value}</p></div>
    </div>
  );
}
