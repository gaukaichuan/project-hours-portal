export default function Home() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Welcome to Timesheet Tracker</h1>
      <p className="text-slate-600 mb-6">Select an option from the sidebar to get started.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <h3 className="font-bold text-lg mb-2">👥 Employees</h3>
          <p className="text-sm text-slate-500">Manage team members and their hourly rates.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <h3 className="font-bold text-lg mb-2">📁 Projects</h3>
          <p className="text-sm text-slate-500">Create projects and assign tasks.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <h3 className="font-bold text-lg mb-2">📝 Timesheets</h3>
          <p className="text-sm text-slate-500">Log weekly hours and submit for approval.</p>
        </div>
      </div>
    </div>
  );
}
