import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Timesheet Tracker',
  description: 'Project Hours Management System',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased text-slate-900">
        <div className="flex min-h-screen">
          <aside className="w-64 bg-slate-900 text-white p-6">
            <h1 className="text-xl font-bold mb-8">⏱️ Timesheet Tracker</h1>
            <nav className="space-y-4 text-sm">
              <a href="/" className="block text-slate-300 hover:text-white">📊 Dashboard</a>
              <a href="/employees" className="block text-slate-300 hover:text-white">👥 Employees</a>
              <a href="/projects" className="block text-slate-300 hover:text-white">📁 Projects</a>
              <a href="/timesheets" className="block text-slate-300 hover:text-white">📝 Timesheets</a>
            </nav>
          </aside>
          <main className="flex-1 p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
