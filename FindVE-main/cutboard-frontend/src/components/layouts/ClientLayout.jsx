import { Link, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../Navbar';
import { LayoutDashboard, FileVideo, MessageSquare, Settings, Plus } from 'lucide-react';

const navItems = [
  { to: '/client/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/client/post-job', icon: Plus, label: 'Post a Job' },
  { to: '/client/jobs', icon: FileVideo, label: 'My Jobs' },
  { to: '/client/messages', icon: MessageSquare, label: 'Messages' },
  { to: '/client/settings', icon: Settings, label: 'Settings' },
];

const ClientLayout = () => {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-bg text-text-main">
      <Navbar />
      <div className="pt-14 flex h-screen">
        {/* Sidebar */}
        <aside className="w-56 bg-card border-r border-border-color hidden md:flex flex-col overflow-y-auto flex-shrink-0">
          <div className="p-4 flex-1">
            <p className="section-label px-3 mb-3 mt-2">Client</p>
            <nav className="space-y-0.5">
              {navItems.map(({ to, icon: Icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    pathname === to
                      ? 'bg-surface text-text-main font-medium'
                      : 'text-text-muted hover:text-text-main hover:bg-surface'
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default ClientLayout;
