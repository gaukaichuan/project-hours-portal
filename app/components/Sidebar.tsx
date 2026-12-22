'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === 'ADMIN';
  const userName = session?.user?.name || session?.user?.email || 'User';

  const navItems = [
    { href: '/', icon: '📊', label: 'Dashboard' },
    { href: '/timesheets', icon: '⏱️', label: 'My Timesheet' },
    { href: '/projects', icon: '📁', label: 'Projects' },
    ...(isAdmin ? [{ href: '/employees', icon: '👥', label: 'Employees' }] : []),
    ...(isAdmin ? [{ href: '/admin/users', icon: '🛡️', label: 'Users' }] : []),
    ...(isAdmin ? [{ href: '/admin/logs', icon: '📋', label: 'Audit Logs' }] : []),
  ];

  return (
    <aside className="w-64 bg-slate-950 text-slate-300 flex flex-col fixed h-full border-r border-slate-800 z-10">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-3">
          <span className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">PH</span>
          Project Hours
        </h1>
        <p className="text-xs text-slate-500 mt-1 ml-11">Time Portal</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <Link key={item.href} href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              pathname === item.href ? 'bg-slate-800 text-white' : 'hover:bg-slate-800 hover:text-white'}`}>
            <span className="text-lg">{item.icon}</span><span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{userName}</p>
            <p className="text-xs text-slate-500">{isAdmin ? '🛡️ Admin' : '👤 User'}</p>
          </div>
        </div>
        <button onClick={() => signOut({ callbackUrl: '/login' })} className="w-full px-3 py-2 rounded-lg bg-rose-600/20 text-rose-400 text-sm font-medium hover:bg-rose-600/30 transition">
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}
