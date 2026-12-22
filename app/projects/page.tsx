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

    // Refresh projects list
    const newProj = await fetch('/api/projects').then(r => r.json());
    setProjects(newProj);
    setEditingOrder(null);
  };

  if (loading) return <p className="text-slate-500">Loading orders…</p>;

  const getProjectForOrder = (orderNumber: string) => projects.find(p => p.code === orderNumber);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Projects (Orders)</h1>
        <p className="text-slate-500 text-sm">Select an order to configure tasks and details for timesheets.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              {['Order #', 'Customer', 'Value', 'Discipline', 'Tasks', 'Status', 'Action'].map(h => (
                <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.length === 0 ? (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-500">No orders found.</td></tr>
            ) : (
              orders.map(o => {
                const proj = getProjectForOrder(o.orderNumber);
                return (
                  <tr key={o.id} className="hover:bg-blue-50">
                    <td className="px-6 py-4 text-sm font-mono font-bold text-blue-600">{o.orderNumber || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm font-semibold">{o.customer?.companyName || '-'}</td>
                    <td className="px-6 py-4 text-sm">RM {Number(o.totalValue).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm">
                      {proj?.discipline ? (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200">{proj.discipline}</span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {proj?.tasks?.length ? `${proj.tasks.length} task(s)` : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${o.closedDate ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                        {o.closedDate ? 'Closed' : 'Open'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => openEdit(o)} className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800">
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

      {/* Configuration Modal */}
      {editingOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="shrink-0 border-b border-slate-200 p-6 flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold">Configure Project Details</h2>
                <p className="text-sm text-slate-500 mt-1">Order: <span className="font-mono font-bold text-blue-600">{editingOrder.orderNumber}</span> · {editingOrder.customer?.companyName}</p>
              </div>
              <button onClick={() => setEditingOrder(null)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center">✕</button>
            </div>
            
            <form onSubmit={saveDetails} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">Discipline</label>
                  <input className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1" value={form.discipline} onChange={e => setForm({ ...form, discipline: e.target.value })} placeholder="e.g. Engineering" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">Project Value</label>
                  <input disabled className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2.5 text-sm mt-1" value={`RM ${Number(editingOrder.totalValue).toLocaleString()}`} />
                </div>
              </div>
              
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">Description</label>
                <textarea rows={2} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm mt-1 resize-none" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">Tasks (one per line)</label>
                <p className="text-xs text-slate-400 mb-1">These will appear in the timesheet dropdown for this project.</p>
                <textarea rows={6} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm resize-none font-mono" value={form.tasks} onChange={e => setForm({ ...form, tasks: e.target.value })} placeholder={'Site Survey\nImplementation\nTesting'} />
              </div>
            </form>

            <div className="shrink-0 border-t border-slate-200 p-6 flex justify-end gap-3 bg-slate-50 rounded-b-2xl">
              <button type="button" onClick={() => setEditingOrder(null)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-semibold hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={saveDetails} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">💾 Save Details</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
