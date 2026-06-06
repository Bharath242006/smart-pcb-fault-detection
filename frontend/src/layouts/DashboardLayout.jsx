import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Cpu,
  History,
  LayoutDashboard,
  LogOut,
  Microscope,
  Shield,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inspect', icon: Microscope, label: 'Inspect PCB' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/history', icon: History, label: 'History' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-sentinel-900 bg-pcb-grid flex">
      <aside className="hidden lg:flex w-64 flex-col glass border-r border-white/10 m-4 mr-0 rounded-2xl p-4">
        <div className="flex items-center gap-3 px-2 py-4 mb-6">
          <div className="p-2 rounded-xl bg-sentinel-accent/20">
            <Cpu className="w-6 h-6 text-sentinel-cyan" />
          </div>
          <div>
            <h1 className="font-bold text-sm">Smart PCB</h1>
            <p className="text-xs text-slate-500">Fault Detection</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => (isActive ? 'nav-link-active' : 'nav-link')}
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 pt-4 mt-4">
          <div className="px-4 py-2 mb-2">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Shield className="w-3 h-3" /> {user?.role}
            </p>
          </div>
          <button onClick={handleLogout} className="nav-link w-full text-red-400 hover:text-red-300">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden glass m-4 mb-0 p-4 flex items-center justify-between">
          <span className="font-bold text-sentinel-cyan">Smart PCB Fault Detection</span>
          <button onClick={handleLogout} className="text-slate-400 text-sm">Logout</button>
        </header>
        <nav className="lg:hidden flex gap-2 overflow-x-auto px-4 py-2">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm whitespace-nowrap ${isActive ? 'bg-sentinel-accent/20 text-sentinel-cyan' : 'text-slate-400'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
