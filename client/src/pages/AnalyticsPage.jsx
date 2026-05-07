import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Brain, User, Calendar, Activity, ChevronDown } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#c0392b', '#d97706', '#0ea47a', '#1a4f8a'];

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState([]);
  const [residents, setResidents] = useState([]);
  const [selectedResidentId, setSelectedResidentId] = useState('all');
  const [residentData, setResidentData] = useState(null);
  const [residentTrends, setResidentTrends] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGlobal = async () => {
      setLoading(true);
      try {
        const [ov, tr, res] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/trends'),
          api.get('/residents?limit=100')
        ]);
        setOverview(ov.data);
        setTrends(tr.data.trends || []);
        setResidents(res.data.residents || []);
      } catch (err) {
        toast.error('Failed to load global analytics');
      } finally {
        setLoading(false);
      }
    };
    loadGlobal();
  }, []);

  useEffect(() => {
    if (selectedResidentId === 'all') {
      setResidentData(null);
      setResidentTrends(null);
      return;
    }

    const loadResidentStats = async () => {
      setLoading(true);
      try {
        const [well, tr] = await Promise.all([
          api.get(`/analytics/wellness/${selectedResidentId}`),
          api.get(`/health-logs/${selectedResidentId}/trends`)
        ]);
        setResidentData(well.data);
        
        // Format resident trends for charts
        if (tr.data.trends) {
          const formatted = tr.data.trends.dates.map((d, i) => ({
            date: d,
            heartRate: tr.data.trends.heartRate[i],
            sleep: tr.data.trends.sleepDuration[i],
            steps: tr.data.trends.dailySteps[i],
            hrv: tr.data.trends.hrv[i],
          }));
          setResidentTrends(formatted);
        }
      } catch (err) {
        toast.error('Failed to load resident statistics');
      } finally {
        setLoading(false);
      }
    };
    loadResidentStats();
  }, [selectedResidentId]);

  if (!overview && !residentData) return (
    <div className="flex flex-col items-center justify-center h-96">
      <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-surface-500 text-sm animate-pulse">Loading analytics engine...</p>
    </div>
  );

  const statusData = [
    { name: 'Critical', value: overview?.criticalResidents || 0, color: '#c0392b' },
    { name: 'Warning', value: overview?.warningResidents || 0, color: '#d97706' },
    { name: 'Stable', value: overview?.stableResidents || 0, color: '#0ea47a' },
  ];

  const selectedResidentObj = residents.find(r => r.id === selectedResidentId);

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      {/* Header & Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-surface-800 dark:text-white">Facility Intelligence</h1>
          <p className="text-sm text-surface-500 font-medium">Real-time clinical performance & resident wellness monitoring</p>
        </div>
        
        <div className="relative group min-w-[240px]">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-surface-400">
            <User size={16} />
          </div>
          <select 
            value={selectedResidentId} 
            onChange={(e) => setSelectedResidentId(e.target.value)}
            className="input-field pl-10 pr-10 appearance-none font-bold text-sm bg-white dark:bg-surface-800 shadow-sm border-surface-200 dark:border-surface-700"
          >
            <option value="all">📊 Entire Facility Overview</option>
            {residents.map(r => (
              <option key={r.id} value={r.id}>{r.fullName} (Room {r.roomNumber})</option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-surface-400">
            <ChevronDown size={16} />
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={selectedResidentId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="space-y-8"
        >
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {selectedResidentId === 'all' ? (
              // Global Stats
              <>
                <StatCard label="Facility Wellness" value={`${overview.facilityWellnessScore}%`} icon={Brain} color="text-accent-500" bg="bg-accent-50/50 dark:bg-accent-900/20" />
                <StatCard label="Avg Heart Rate" value={`${overview.avgHeartRate} bpm`} icon={TrendingUp} color="text-danger-500" bg="bg-danger-50/50 dark:bg-danger-900/20" />
                <StatCard label="Avg Daily Steps" value={overview.avgDailySteps} icon={BarChart3} color="text-primary-500" bg="bg-primary-50/50 dark:bg-primary-900/20" />
                <StatCard label="Active Alerts" value={overview.activeAlerts} icon={Users} color="text-warn-500" bg="bg-warn-50/50 dark:bg-warn-900/20" />
              </>
            ) : (
              // Resident Specific Stats
              <>
                <StatCard label="Wellness Score" value={`${residentData?.wellnessScore || '--'}%`} icon={Brain} color="text-primary-500" bg="bg-primary-50/50 dark:bg-primary-900/20" />
                <StatCard label="Current Heart Rate" value={`${selectedResidentObj?.heartRate || '--'} bpm`} icon={Activity} color="text-danger-500" bg="bg-danger-50/50 dark:bg-danger-900/20" />
                <StatCard label="Step Average" value={selectedResidentObj?.dailySteps || '0'} icon={BarChart3} color="text-accent-500" bg="bg-accent-50/50 dark:bg-accent-900/20" />
                <StatCard label="Biological Age" value={residentData?.biologicalAge || '--'} icon={Calendar} color="text-warn-500" bg="bg-warn-50/50 dark:bg-warn-900/20" />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Distribution or Insights */}
            <div className="space-y-6">
              {selectedResidentId === 'all' ? (
                <div className="glass-card p-6 h-full">
                  <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                    <Activity size={16} className="text-primary-500" /> Resident Status
                  </h3>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={5} strokeWidth={0}>
                          {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 11, fontWeight: 'bold' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-col gap-3 mt-6">
                    {statusData.map((s) => (
                      <div key={s.name} className="flex items-center justify-between p-2 rounded-lg bg-surface-50 dark:bg-surface-800/50 border border-surface-100 dark:border-surface-700">
                        <div className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                          <span className="text-[11px] font-bold text-surface-500 uppercase">{s.name}</span>
                        </div>
                        <span className="text-xs font-black text-surface-800 dark:text-white">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass-card p-6 h-full border-t-4 border-t-primary-500">
                  <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                    <Brain size={16} className="text-primary-500" /> Risk Assessment
                  </h3>
                  <div className="space-y-4">
                    {residentData?.insights?.slice(0, 3).map((ins, i) => (
                      <div key={i} className={`p-4 rounded-xl border-l-4 ${ins.severity === 'critical' ? 'bg-danger-50 border-l-danger-500' : 'bg-primary-50 border-l-primary-500'}`}>
                         <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">{ins.icon}</span>
                            <span className="font-bold text-[10px] uppercase text-surface-700">{ins.title}</span>
                         </div>
                         <p className="text-xs text-surface-500 leading-relaxed font-medium">{ins.message}</p>
                      </div>
                    ))}
                    {!residentData?.insights?.length && <p className="text-sm text-surface-400 italic text-center py-8">No specific risks identified</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Charts */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-card p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-sm text-surface-800 dark:text-white uppercase tracking-wider">
                    {selectedResidentId === 'all' ? 'Weekly Facility Trends' : `${selectedResidentObj?.fullName} - Performance Trends`}
                  </h3>
                  <div className="flex gap-4">
                     <LegendItem label="HR" color="#c0392b" />
                     <LegendItem label="Steps" color="#0ea47a" />
                  </div>
                </div>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedResidentId === 'all' ? trends : residentTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="date" tickFormatter={(d) => d?.slice(5)} tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#9aabb8" axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#9aabb8" axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Line type="monotone" dataKey={selectedResidentId === 'all' ? 'avgHeartRate' : 'heartRate'} stroke="#c0392b" strokeWidth={3} name="Heart Rate" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey={selectedResidentId === 'all' ? 'avgSteps' : 'steps'} stroke="#0ea47a" strokeWidth={3} name="Steps" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Table: Only in Global View */}
          {selectedResidentId === 'all' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="glass-card overflow-hidden">
              <div className="p-6 border-b border-surface-100 dark:border-surface-700">
                <h3 className="font-bold text-sm text-surface-800 dark:text-white uppercase tracking-wider">Resident Performance Leaderboard</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-surface-50 dark:bg-surface-800/50">
                      <th className="py-4 px-6 text-[10px] font-black text-surface-400 uppercase tracking-widest">Resident</th>
                      <th className="py-4 px-6 text-[10px] font-black text-surface-400 uppercase tracking-widest">Wellness</th>
                      <th className="py-4 px-6 text-[10px] font-black text-surface-400 uppercase tracking-widest">Status</th>
                      <th className="py-4 px-6 text-[10px] font-black text-surface-400 uppercase tracking-widest">Activity</th>
                      <th className="py-4 px-6 text-[10px] font-black text-surface-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
                    {residents.slice(0, 10).map((r) => (
                      <tr key={r.id} className="hover:bg-surface-50/50 dark:hover:bg-surface-700/20 transition-colors group">
                        <td className="py-4 px-6">
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-500 flex items-center justify-center font-bold text-xs uppercase">{r.fullName[0]}</div>
                              <div>
                                 <div className="text-sm font-bold text-surface-800 dark:text-white">{r.fullName}</div>
                                 <div className="text-[10px] text-surface-400 font-bold uppercase">Room {r.roomNumber}</div>
                              </div>
                           </div>
                        </td>
                        <td className="py-4 px-6">
                           <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 bg-surface-100 dark:bg-surface-700 rounded-full overflow-hidden">
                                 <div className="h-full bg-primary-500" style={{ width: '85%' }}></div>
                              </div>
                              <span className="text-[11px] font-black text-surface-700 dark:text-surface-300">85%</span>
                           </div>
                        </td>
                        <td className="py-4 px-6">
                           <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${r.status === 'critical' ? 'status-critical' : r.status === 'warning' ? 'status-warning' : 'status-stable'}`}>
                              {r.status}
                           </span>
                        </td>
                        <td className="py-4 px-6">
                           <div className="text-xs font-bold text-surface-700 dark:text-surface-300">{r.dailySteps} <span className="text-[10px] text-surface-400 font-medium">Steps</span></div>
                        </td>
                        <td className="py-4 px-6 text-right">
                           <button onClick={() => setSelectedResidentId(r.id)} className="text-xs font-black text-primary-500 uppercase tracking-widest hover:underline">View Analytics</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, bg }) {
  return (
    <div className="glass-card p-6 flex items-center gap-4 group hover:scale-[1.02] transition-transform duration-300 shadow-sm border-surface-100 dark:border-surface-700">
      <div className={`w-12 h-12 rounded-2xl ${bg} ${color} flex items-center justify-center shadow-sm group-hover:rotate-6 transition-transform`}>
        <Icon size={24} />
      </div>
      <div>
        <div className="text-[10px] text-surface-400 font-black uppercase tracking-widest mb-0.5">{label}</div>
        <div className={`text-2xl font-black text-surface-800 dark:text-white leading-none`}>{value}</div>
      </div>
    </div>
  );
}

function LegendItem({ label, color }) {
  return (
    <div className="flex items-center gap-2">
       <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: color }}></div>
       <span className="text-[10px] font-black text-surface-500 uppercase tracking-widest">{label}</span>
    </div>
  );
}
