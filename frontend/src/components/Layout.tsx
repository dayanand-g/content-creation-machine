import React from 'react';
import { LayoutDashboard, MessageSquareText, Settings, Upload } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Reply Queue', path: '/queue', icon: MessageSquareText },
    { name: 'Data Ingestion', path: '/ingest', icon: Upload },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-brand-bg font-sans text-gray-800">
      {/* Sage Green Sidebar */}
      <aside className="w-64 bg-brand-sidebar text-white flex flex-col p-6 shadow-xl z-10">
        <div className="mb-10 mt-4">
          <h1 className="text-2xl font-bold tracking-tight text-[#F7F5F2]">CreatorAI</h1>
          <p className="text-sm text-brand-bg/80 mt-1">Audience Insights</p>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-white/20 font-medium shadow-sm' 
                    : 'hover:bg-white/10 text-white/90'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-brand-bg' : 'text-white/70'} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-10">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}