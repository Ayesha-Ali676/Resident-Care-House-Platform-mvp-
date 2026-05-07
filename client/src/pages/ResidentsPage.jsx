import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Heart, Stethoscope } from 'lucide-react';
import api from '../services/api';

export default function ResidentsPage() {
  const [residents, setResidents] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/residents', { params: { search, status: filter !== 'all' ? filter : undefined } });
        setResidents(data.residents || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, [search, filter]);

  const statusColor = (s) => s === 'critical' ? 'status-critical' : s === 'warning' ? 'status-warning' : 'status-stable';
  const dotColor = (s) => s === 'critical' ? 'bg-danger-500' : s === 'warning' ? 'bg-warn-500' : 'bg-accent-500';

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input className="input-field pl-10" placeholder="Search by name or room..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {['all', 'critical', 'warning', 'stable'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${filter === f ? 'bg-primary-500 text-white' : 'btn-outline text-xs py-2'}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {residents.map((r, i) => (
          <motion.div key={r.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            onClick={() => navigate(`/residents/${r.id}`)} className="glass-card-hover p-5 cursor-pointer">
            <div className="flex justify-between items-start mb-3">
              <div className="w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-500 font-bold text-sm flex items-center justify-center">
                {r.fullName?.split(' ').map((n) => n[0]).join('')}
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${statusColor(r.status)}`}>{r.status?.toUpperCase()}</span>
            </div>
            <h3 className="font-bold text-[15px] text-surface-800 dark:text-white mb-0.5">{r.fullName}</h3>
            <p className="text-xs text-surface-500 mb-2">Room {r.roomNumber} · Age {r.age} · {r.gender}</p>
            <div className="text-xs text-primary-500 font-medium bg-primary-50 dark:bg-primary-900/20 px-2.5 py-1 rounded-md mb-3 inline-block">{r.condition}</div>
            <div className="flex gap-4 text-xs text-surface-500">
              <span className="flex items-center gap-1"><Heart size={12} className="text-danger-400" /> {r.heartRate} bpm</span>
              <span className="flex items-center gap-1"><Stethoscope size={12} className="text-primary-400" /> {r.bloodPressureSys}/{r.bloodPressureDia}</span>
            </div>
            <div className="text-[10px] text-surface-400 mt-2">Last assessed: {r.lastAssessed ? new Date(r.lastAssessed).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}</div>
          </motion.div>
        ))}
      </div>
      {residents.length === 0 && <p className="text-center text-surface-400 py-12">No residents found</p>}
    </div>
  );
}
