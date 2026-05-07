import { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, User, Bell, Shield, Save } from 'lucide-react';
import useThemeStore from '../store/themeStore';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { dark, toggle } = useThemeStore();
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState({ critical: true, warning: true, info: false, email: false });

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Profile */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 flex items-center gap-2"><User size={16} /> Profile</h3>
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-full bg-primary-500 text-white text-xl font-bold flex items-center justify-center">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <div className="font-bold text-surface-800 dark:text-white">{user?.firstName} {user?.lastName}</div>
            <div className="text-sm text-surface-500">{user?.email}</div>
            <div className="text-xs text-primary-500 capitalize font-semibold mt-0.5">{user?.role}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label-field">First Name</label><input className="input-field" defaultValue={user?.firstName} /></div>
          <div><label className="label-field">Last Name</label><input className="input-field" defaultValue={user?.lastName} /></div>
          <div className="col-span-2"><label className="label-field">Email</label><input className="input-field" defaultValue={user?.email} disabled /></div>
        </div>
        <button onClick={() => toast.success('Profile saved')} className="btn-primary text-xs mt-4 flex items-center gap-2"><Save size={14} /> Save Changes</button>
      </motion.div>

      {/* Appearance */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
        <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 flex items-center gap-2">{dark ? <Moon size={16} /> : <Sun size={16} />} Appearance</h3>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-surface-700 dark:text-surface-300">Dark Mode</div>
            <div className="text-xs text-surface-500">Toggle dark/light theme</div>
          </div>
          <button onClick={toggle} className={`w-12 h-6 rounded-full transition-all duration-300 ${dark ? 'bg-primary-500' : 'bg-surface-300'} relative`}>
            <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all duration-300 shadow-sm ${dark ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>
      </motion.div>

      {/* Notifications */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
        <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 flex items-center gap-2"><Bell size={16} /> Notifications</h3>
        {[
          { key: 'critical', label: 'Critical Alerts', desc: 'Emergency and critical health alerts' },
          { key: 'warning', label: 'Warning Alerts', desc: 'Health monitoring warnings' },
          { key: 'info', label: 'Info Updates', desc: 'General information updates' },
          { key: 'email', label: 'Email Notifications', desc: 'Receive alerts via email' },
        ].map((n) => (
          <div key={n.key} className="flex items-center justify-between py-3 border-b border-surface-100 dark:border-surface-700 last:border-0">
            <div><div className="text-sm font-medium text-surface-700 dark:text-surface-300">{n.label}</div><div className="text-xs text-surface-500">{n.desc}</div></div>
            <button onClick={() => setNotifications((p) => ({ ...p, [n.key]: !p[n.key] }))} className={`w-10 h-5 rounded-full transition-all ${notifications[n.key] ? 'bg-accent-500' : 'bg-surface-300'} relative`}>
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${notifications[n.key] ? 'left-5' : 'left-0.5'}`} />
            </button>
          </div>
        ))}
      </motion.div>

      {/* Security */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
        <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 flex items-center gap-2"><Shield size={16} /> Security</h3>
        <div className="space-y-3">
          <div><label className="label-field">Current Password</label><input type="password" className="input-field" placeholder="••••••••" /></div>
          <div><label className="label-field">New Password</label><input type="password" className="input-field" placeholder="Min 6 characters" /></div>
          <div><label className="label-field">Confirm New Password</label><input type="password" className="input-field" placeholder="••••••••" /></div>
        </div>
        <button onClick={() => toast.success('Password updated')} className="btn-primary text-xs mt-4">Update Password</button>
      </motion.div>
    </div>
  );
}
