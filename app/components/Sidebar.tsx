'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();
  const navItems = [
    { href: '/', icon: '📊', label: 'Dashboard' },
    { href: '/timesheets', icon: '⏱️', label: 'My Timesheet' },
    { href: '/projects', icon: '📁', label: 'Projects' },
    { href: '/employees', icon: '👥', label: 'Employees' },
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
      <div className="p-4 border-t border-slate-800 text-xs text-slate-600 text-center">© 2026 Project Hours</div>
    </aside>
  );
}
