import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, AlertTriangle, CheckCircle, Activity, Brain, TrendingUp, ArrowRight, Heart, Moon } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const card = (i) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08 } });

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [residents, setResidents] = useState([]);
  const [trends, setTrends] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [ov, al, res, tr] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/alerts?limit=5'),
          api.get('/residents?limit=6'),
          api.get('/analytics/trends'),
        ]);
        setOverview(ov.data);
        setAlerts(al.data.alerts || []);
        setResidents(res.data.residents || []);
        setTrends(tr.data.trends || []);
      } catch {}
    };
    load();
  }, []);

  if (!overview) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;

  const stats = [
    { label: 'Total Residents', value: overview.totalResidents, icon: Users, color: 'text-primary-500', bg: 'bg-primary-50 dark:bg-primary-900/20' },
    { label: 'Critical Alerts', value: overview.criticalResidents, icon: AlertTriangle, color: 'text-danger-500', bg: 'bg-danger-50 dark:bg-danger-900/20' },
    { label: 'Needs Attention', value: overview.warningResidents, icon: Activity, color: 'text-warn-500', bg: 'bg-warn-50 dark:bg-warn-900/20' },
    { label: 'Stable', value: overview.stableResidents, icon: CheckCircle, color: 'text-accent-500', bg: 'bg-accent-50 dark:bg-accent-900/20' },
  ];

  const statusColor = (s) => s === 'critical' ? 'bg-danger-500' : s === 'warning' ? 'bg-warn-500' : 'bg-accent-500';
  const sevBadge = (s) => s === 'critical' ? 'status-critical' : 'status-warning';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} {...card(i)} className="glass-card p-5 flex items-start gap-4">
            <div className={`w-11 h-11 rounded-xl ${s.bg} ${s.color} flex items-center justify-center`}><s.icon size={20} /></div>
            <div>
              <div className={`text-3xl font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-surface-500 font-medium">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Wellness Score + Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div {...card(4)} className="glass-card p-6 flex flex-col items-center justify-center">
          <div className="relative w-32 h-32 mb-3">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none" stroke="currentColor" className="text-surface-200 dark:text-surface-700" strokeWidth="3" />
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none" stroke="currentColor" className="text-accent-500" strokeWidth="3"
                strokeDasharray={`${overview.facilityWellnessScore}, 100`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-surface-800 dark:text-white">{overview.facilityWellnessScore}</span>
              <span className="text-[10px] text-surface-500 font-semibold uppercase">Wellness</span>
            </div>
          </div>
          <h3 className="font-bold text-sm text-surface-800 dark:text-white">Facility Score</h3>
          <p className="text-xs text-surface-500 mt-1">Based on resident health data</p>
        </motion.div>

        <motion.div {...card(5)} className="glass-card p-5 lg:col-span-2">
          <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 flex items-center gap-2"><Heart size={16} className="text-danger-500" /> Heart Rate Trends (7 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trends}>
              <defs><linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c0392b" stopOpacity={0.3} /><stop offset="100%" stopColor="#c0392b" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tickFormatter={(d) => d?.slice(5)} tick={{ fontSize: 10 }} stroke="#9aabb8" />
              <YAxis tick={{ fontSize: 10 }} stroke="#9aabb8" domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e2e8f0' }} />
              <Area type="monotone" dataKey="avgHeartRate" stroke="#c0392b" fill="url(#hrGrad)" strokeWidth={2} name="Avg HR (bpm)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Alerts + Residents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div {...card(6)} className="glass-card p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-surface-800 dark:text-white flex items-center gap-2">🔔 Active Alerts</h3>
            <button onClick={() => navigate('/alerts')} className="text-xs text-primary-500 font-semibold hover:underline flex items-center gap-1">View All <ArrowRight size={12} /></button>
          </div>
          <div className="space-y-3">
            {alerts.filter(a => !a.resolved).slice(0, 4).map((a) => (
              <div key={a.id} className={`p-3 rounded-lg border-l-4 ${a.severity === 'critical' ? 'border-l-danger-500 bg-danger-50/50 dark:bg-danger-900/10' : 'border-l-warn-500 bg-warn-50/50 dark:bg-warn-900/10'}`}>
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sevBadge(a.severity)}`}>{a.severity.toUpperCase()}</span>
                  <span className="text-[10px] text-surface-400">{new Date(a.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="text-xs font-semibold text-surface-800 dark:text-white">{a.residentName} · Room {a.roomNumber}</div>
                <div className="text-[11px] text-surface-500 mt-0.5 leading-relaxed">{a.message}</div>
              </div>
            ))}
            {alerts.filter(a => !a.resolved).length === 0 && <p className="text-sm text-surface-400 text-center py-6">No active alerts ✓</p>}
          </div>
        </motion.div>

        <motion.div {...card(7)} className="glass-card p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-surface-800 dark:text-white flex items-center gap-2">👥 Residents Overview</h3>
            <button onClick={() => navigate('/residents')} className="text-xs text-primary-500 font-semibold hover:underline flex items-center gap-1">View All <ArrowRight size={12} /></button>
          </div>
          <div className="space-y-2.5">
            {residents.slice(0, 5).map((r) => (
              <div key={r.id} onClick={() => navigate(`/residents/${r.id}`)} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700/50 cursor-pointer transition-all">
                <div className="w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-500 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {r.fullName?.split(' ').map((n) => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-surface-800 dark:text-white truncate">{r.fullName}</div>
                  <div className="text-[11px] text-surface-400">Room {r.roomNumber} · Age {r.age}</div>
                </div>
                <div className={`w-2.5 h-2.5 rounded-full ${statusColor(r.status)} flex-shrink-0`} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Activity Chart */}
      <motion.div {...card(8)} className="glass-card p-5">
        <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 flex items-center gap-2"><Moon size={16} className="text-primary-400" /> Sleep & Activity Trends</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" tickFormatter={(d) => d?.slice(5)} tick={{ fontSize: 10 }} stroke="#9aabb8" />
            <YAxis tick={{ fontSize: 10 }} stroke="#9aabb8" />
            <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e2e8f0' }} />
            <Bar dataKey="avgSleepDuration" fill="#1a4f8a" radius={[4, 4, 0, 0]} name="Avg Sleep (hrs)" />
            <Bar dataKey="totalAlerts" fill="#c0392b" radius={[4, 4, 0, 0]} name="Alerts" />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
