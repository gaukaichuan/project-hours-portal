'use client';
import { useState, useEffect } from 'react';

export default function ProjectsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingOrder, setEditingOrder] = useState<any | null>(null);
  const [form, setForm] = useState({ discipline: '', description: '', tasks: '' });

  useEffect(() => {
    Promise.all([
      fetch('/api/orders').then(r => r.json()),
      fetch('/api/projects').then(r => r.json()),
    ]).then(([ord, proj]) => {
      setOrders(ord);
      setProjects(proj);
      setLoading(false);
    });
  }, []);

  const openEdit = (order: any) => {
    const project = projects.find(p => p.code === order.orderNumber);
    setEditingOrder(order);
    setForm({
      discipline: project?.discipline || '',
      description: project?.description || '',
      tasks: (project?.tasks || []).map((t: any) => t.name).join('\n'),
    });
  };

  const saveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber: editingOrder.orderNumber,
        customerName: editingOrder.customer?.companyName,
        discipline: form.discipline,
        description: form.description,
        tasks: form.tasks,
      }),
    });
    const newProj = await fetch('/api/projects').then(r => r.json());
    setProjects(newProj);
    setEditingOrder(null);
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-800 p-6 shadow-xl">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
        <div className="relative">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-4xl">📁</span> Projects (Orders)</h1>
          <p className="text-violet-100 text-sm mt-1">Select an order to configure tasks and details for timesheets.</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-gradient-to-b from-slate-50 to-slate-100">
              <tr>
                {['Order #', 'Customer', 'Value', 'Discipline', 'Tasks', 'Status', 'Action'].map(h => (
                  <th key={h} className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3"><div className="text-5xl">📭</div><p className="text-slate-400 text-lg font-medium">No orders found</p></div>
                </td></tr>
              ) : (
                orders.map(o => {
                  const proj = projects.find(p => p.code === o.orderNumber);
                  return (
                    <tr key={o.id} className="hover:bg-violet-50/50 transition-all group">
                      <td className="px-6 py-4 text-sm font-mono font-bold text-blue-600">{o.orderNumber || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">{o.customer?.companyName || '-'}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-700">RM {Number(o.totalValue).toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm">
                        {proj?.discipline ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-sm">{proj.discipline}</span>
                        ) : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {proj?.tasks?.length ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">{proj.tasks.length} task(s)</span>
                        ) : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${o.closedDate ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                          {o.closedDate ? 'Closed' : 'Open'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => openEdit(o)} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-all hover:scale-105 shadow-md flex items-center gap-2">
                          ⚙️ Configure
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Configuration Modal */}
      {editingOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-slate-200">
            <div className="shrink-0 border-b border-slate-200 p-6 bg-gradient-to-br from-slate-50 to-white rounded-t-2xl flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Configure Project Details</h2>
                <p className="text-sm text-slate-500 mt-1">Order: <span className="font-mono font-bold text-blue-600">{editingOrder.orderNumber}</span> · {editingOrder.customer?.companyName}</p>
              </div>
              <button onClick={() => setEditingOrder(null)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">✕</button>
            </div>
            
            <form onSubmit={saveDetails} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Discipline</label>
                  <input className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm mt-1 focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-all" value={form.discipline} onChange={e => setForm({ ...form, discipline: e.target.value })} placeholder="e.g. Engineering" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Project Value</label>
                  <input disabled className="w-full border border-slate-200 bg-slate-50 rounded-lg px-4 py-2.5 text-sm mt-1 font-bold text-slate-700" value={`RM ${Number(editingOrder.totalValue).toLocaleString()}`} />
                </div>
              </div>
              
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Description</label>
                <textarea rows={2} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm mt-1 resize-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-all" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tasks (one per line)</label>
                <p className="text-xs text-slate-400 mb-2">These will appear in the timesheet dropdown for this project.</p>
                <textarea rows={6} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm resize-none font-mono focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-all" value={form.tasks} onChange={e => setForm({ ...form, tasks: e.target.value })} placeholder={'Site Survey\nImplementation\nTesting'} />
              </div>
            </form>

            <div className="shrink-0 border-t border-slate-200 p-6 flex justify-end gap-3 bg-slate-50 rounded-b-2xl">
              <button type="button" onClick={() => setEditingOrder(null)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors">Cancel</button>
              <button type="button" onClick={saveDetails} className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg text-sm font-bold hover:from-violet-700 hover:to-purple-700 transition-all hover:scale-105 shadow-lg">💾 Save Details</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
