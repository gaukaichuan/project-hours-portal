'use client';
import { useState, useEffect } from 'react';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => { setProjects(data); setIsLoading(false); })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <p className="text-slate-500">Loading projects…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Projects (Orders)</h1>
        <p className="text-slate-500 text-sm">Synced from Deals Tracker. Order numbers become project codes.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              {['Order #', 'Customer', 'Discipline', 'Value', 'Status', 'Description'].map(h => (
                <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-500">No orders found. Create orders in Deals Tracker first.</td></tr>
            ) : (
              projects.map(p => (
                <tr key={p.id} className="hover:bg-blue-50">
                  <td className="px-6 py-4 text-sm font-mono font-bold text-blue-600">{p.code}</td>
                  <td className="px-6 py-4 text-sm font-semibold">{p.customer}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{p.discipline}</td>
                  <td className="px-6 py-4 text-sm">RM {Number(p.totalValue).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${p.status === 'Closed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 truncate max-w-[200px]">{p.name}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <strong>ℹ️ Note:</strong> Projects are automatically synced from your Deals Tracker orders. To add new projects, create orders in the Deals Tracker app.
      </div>
    </div>
  );
}
