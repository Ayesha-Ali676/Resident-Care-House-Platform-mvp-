import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Bell, UserPlus, BarChart3, Settings, LogOut, ChevronLeft, ChevronRight, Shield, Heart } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/residents', icon: Users, label: 'Residents' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/residents/new', icon: UserPlus, label: 'Add Resident', roles: ['admin', 'caregiver'] },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` : 'U';

  return (
    <aside className={`${collapsed ? 'w-[68px]' : 'w-[230px]'} gradient-primary flex flex-col transition-all duration-300 flex-shrink-0 relative`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10">
        <div className="w-9 h-9 rounded-lg bg-accent-500 flex items-center justify-center text-white text-lg flex-shrink-0">
          <Heart size={18} />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <div className="text-white font-bold text-sm whitespace-nowrap">ResidentCare</div>
            <div className="text-primary-300 text-[10px] whitespace-nowrap">Clinical Portal</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 flex flex-col gap-1">
        {navItems
          .filter((item) => !item.roles || item.roles.includes(user?.role))
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 group whitespace-nowrap
                ${isActive ? 'bg-white/15 text-white shadow-sm' : 'text-primary-200 hover:bg-white/8 hover:text-white'}`
              }
            >
              <item.icon size={18} className="flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
      </nav>

      {/* Footer */}
      <div className="px-2 py-3 border-t border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2.5 px-2 mb-3 animate-fade-in">
            <div className="w-8 h-8 rounded-full bg-accent-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{initials}</div>
            <div className="overflow-hidden">
              <div className="text-white text-xs font-semibold truncate">{user?.firstName} {user?.lastName}</div>
              <div className="text-primary-300 text-[10px] capitalize">{user?.role}</div>
            </div>
          </div>
        )}
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-primary-200 hover:bg-white/8 hover:text-white text-xs font-medium transition-all">
          <LogOut size={16} className="flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
        <button onClick={() => setCollapsed(!collapsed)} className="flex items-center justify-center w-full mt-2 py-1.5 rounded-md bg-white/10 text-primary-200 hover:text-white transition-all">
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>
    </aside>
  );
}
