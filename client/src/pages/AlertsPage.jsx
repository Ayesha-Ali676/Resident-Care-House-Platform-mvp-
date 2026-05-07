import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCircle, AlertTriangle, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const params = {};
      if (filter === 'critical' || filter === 'warning') params.severity = filter;
      if (filter === 'resolved') params.resolved = 'true';
      if (filter === 'active') params.resolved = 'false';
      const { data } = await api.get('/alerts', { params });
      setAlerts(data.alerts || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const resolve = async (id) => {
    try {
      await api.patch(`/alerts/${id}/resolve`);
      toast.success('Alert resolved');
      load();
    } catch { toast.error('Failed'); }
  };

  const sevStyle = (s) => s === 'critical' ? 'border-l-danger-500 bg-danger-50/40 dark:bg-danger-900/10' : s === 'warning' ? 'border-l-warn-500 bg-warn-50/40 dark:bg-warn-900/10' : 'border-l-primary-500 bg-primary-50/40 dark:bg-primary-900/10';
  const sevBadge = (s) => s === 'critical' ? 'bg-danger-500' : s === 'warning' ? 'bg-warn-500' : 'bg-primary-500';

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;

  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="animate-fade-in">
      {unresolvedCount > 0 && (
        <div className="bg-danger-50 dark:bg-danger-900/20 text-danger-500 font-semibold text-sm p-3.5 rounded-lg border border-danger-300 dark:border-danger-700 mb-5 flex items-center gap-2">
          <AlertTriangle size={16} /> {unresolvedCount} alert{unresolvedCount > 1 ? 's' : ''} require attention
        </div>
      )}

      <div className="flex gap-2 mb-5 flex-wrap">
        {['all', 'active', 'critical', 'warning', 'resolved'].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${filter === f ? 'bg-primary-500 text-white' : 'btn-outline text-xs py-2'}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {alerts.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
            className={`glass-card p-4 border-l-4 ${a.resolved ? 'opacity-60 border-l-surface-300' : sevStyle(a.severity)}`}>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold text-white px-2.5 py-0.5 rounded-full ${a.resolved ? 'bg-surface-400' : sevBadge(a.severity)}`}>
                  {a.resolved ? '✓ RESOLVED' : a.severity?.toUpperCase()}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-surface-100 dark:bg-surface-700 text-surface-500 font-medium capitalize">{a.type?.replace('_', ' ')}</span>
              </div>
              <span className="text-[10px] text-surface-400">{new Date(a.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="text-sm font-bold text-surface-800 dark:text-white mb-1">{a.residentName} · Room {a.roomNumber}</div>
            <p className="text-xs text-surface-500 leading-relaxed mb-3">{a.message}</p>
            <div className="flex gap-2">
              <button onClick={() => navigate(`/residents/${a.residentId}`)} className="btn-outline text-[11px] py-1.5 px-3">View Resident</button>
              {!a.resolved && <button onClick={() => resolve(a.id)} className="btn-accent text-[11px] py-1.5 px-3 flex items-center gap-1"><CheckCircle size={12} /> Resolve</button>}
            </div>
          </motion.div>
        ))}
        {alerts.length === 0 && <p className="text-center text-surface-400 py-12">No alerts match the filter</p>}
      </div>
    </div>
  );
}
