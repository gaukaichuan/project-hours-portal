'use client';
import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => { fetch('/api/dashboard').then(r => r.json()).then(setStats); }, []);
  if (!stats) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-6 shadow-xl">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
        <div className="relative">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-4xl">📊</span> Dashboard</h1>
          <p className="text-blue-100 text-sm mt-1">Project hours overview and team performance.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="👥" label="Employees" value={stats.employeeCount} color="blue" />
        <StatCard icon="📁" label="Projects" value={stats.projectCount} color="violet" />
        <StatCard icon="⏱️" label="Hours Logged" value={stats.totalHours} color="emerald" />
        <StatCard icon="📝" label="Pending Approval" value={stats.pendingCount} color="amber" />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 hover:shadow-xl transition-all">
          <h3 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center gap-2"><span className="w-1 h-5 bg-blue-600 rounded-full"></span> Hours by Project</h3>
          {stats.projectHours.length === 0 ? <p className="text-slate-400 text-sm py-8 text-center">No hours logged yet.</p> : (
            <div className="space-y-4">
              {stats.projectHours.map((p: any) => (
                <div key={p.code} className="group">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-bold text-slate-700 group-hover:text-blue-600 transition-colors">{p.code} · {p.name}</span>
                    <span className="font-bold text-slate-500">{p.hours} hrs</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(p.hours / stats.maxProjectHours) * 100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 hover:shadow-xl transition-all">
          <h3 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center gap-2"><span className="w-1 h-5 bg-emerald-600 rounded-full"></span> Recent Activity</h3>
          <div className="space-y-3">
            <ActivityItem icon="✅" text="System initialized" time="Just now" />
            <ActivityItem icon="📁" text={`${stats.projectCount} projects synced from Deals Tracker`} time="Today" />
            <ActivityItem icon="👥" text={`${stats.employeeCount} employees registered`} time="Today" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: any) {
  const colors: any = {
    blue: 'from-blue-500 to-blue-600', violet: 'from-violet-500 to-violet-600',
    emerald: 'from-emerald-500 to-emerald-600', amber: 'from-amber-500 to-amber-600',
  };
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-2xl shadow-lg`}>{icon}</div>
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
      </div>
    </div>
  );
}

function ActivityItem({ icon, text, time }: any) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-lg shrink-0">{icon}</div>
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-800">{text}</p>
        <p className="text-xs text-slate-400 mt-0.5">{time}</p>
      </div>
    </div>
  );
}
