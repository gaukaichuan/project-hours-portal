import type { Metadata } from 'next';
import './globals.css';
import Sidebar from './components/Sidebar';
import { Providers } from './providers';

export const metadata: Metadata = { title: 'Project Hours Portal', description: 'Timesheet System' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased text-slate-900 bg-slate-50">
        <Providers>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 ml-64 p-8">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
