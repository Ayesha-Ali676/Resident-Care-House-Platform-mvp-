import { useLocation } from 'react-router-dom';
import { Moon, Sun, Bell } from 'lucide-react';
import useThemeStore from '../../store/themeStore';
import useAuthStore from '../../store/authStore';

const titles = {
  '/': 'Dashboard',
  '/residents': 'Residents',
  '/residents/new': 'Add New Resident',
  '/alerts': 'Alerts & Notifications',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
};

export default function TopBar({ alertCount = 0 }) {
  const location = useLocation();
  const { dark, toggle } = useThemeStore();
  const { user } = useAuthStore();
  const title = titles[location.pathname] || 'Resident Care House';
  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` : 'U';

  return (
    <header className="bg-white dark:bg-surface-800 border-b border-surface-300 dark:border-surface-700 px-6 py-3.5 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="text-lg font-bold text-surface-800 dark:text-white">{title}</h1>
        <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">
          {new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>
      <div className="flex items-center gap-3">
        {alertCount > 0 && (
          <div className="flex items-center gap-1.5 bg-danger-50 dark:bg-danger-900/30 text-danger-500 text-xs font-semibold px-3 py-1.5 rounded-full border border-danger-300 dark:border-danger-700 animate-pulse-soft">
            <span className="w-2 h-2 bg-danger-500 rounded-full"></span>
            {alertCount} Critical
          </div>
        )}
        <button onClick={toggle} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 dark:text-surface-400 transition-all">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="w-9 h-9 rounded-full bg-primary-500 text-white font-bold text-xs flex items-center justify-center">{initials}</div>
      </div>
    </header>
  );
}
