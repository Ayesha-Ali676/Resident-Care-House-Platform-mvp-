import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Thermometer, Footprints, Brain, Moon, Send } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ResidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [insights, setInsights] = useState(null);
  const [trends, setTrends] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [noteCategory, setNoteCategory] = useState('observation');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [res, ins, tr] = await Promise.all([
          api.get(`/residents/${id}`).catch(e => { console.error('Res fail', e); throw e; }),
          api.get(`/analytics/wellness/${id}`).catch(e => ({ data: null })), // Non-critical
          api.get(`/health-logs/${id}/trends`).catch(e => ({ data: { trends: null } })), // Non-critical
        ]);
        
        if (!res.data || !res.data.resident) {
          throw new Error('Resident not found');
        }

        setData(res.data);
        setInsights(ins.data);
        setTrends(tr.data.trends);
      } catch (err) {
        console.error('Failed to load resident details:', err);
        setError(err.message || 'Failed to load resident');
        toast.error('Failed to load resident details');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const addNote = async () => {
    if (!noteText.trim()) return;
    try {
      await api.post('/notes', { residentId: id, content: noteText, category: noteCategory });
      toast.success('Note added');
      setNoteText('');
      const res = await api.get(`/residents/${id}`);
      setData(res.data);
    } catch { toast.error('Failed to add note'); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96">
      <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-surface-500 text-sm animate-pulse">Loading clinical profile...</p>
    </div>
  );

  if (error || !data || !data.resident) return (
    <div className="flex flex-col items-center justify-center h-96 glass-card mx-auto max-w-md p-8 text-center">
      <div className="w-16 h-16 bg-danger-50 text-danger-500 rounded-full flex items-center justify-center mb-4">
        <Heart size={32} />
      </div>
      <h2 className="text-xl font-bold text-surface-800 dark:text-white mb-2">Error Loading Profile</h2>
      <p className="text-sm text-surface-500 mb-6">{error || 'The resident profile could not be found.'}</p>
      <button onClick={() => navigate('/residents')} className="btn-primary flex items-center gap-2">
        <ArrowLeft size={16} /> Back to Residents
      </button>
    </div>
  );

  const r = data.resident;
  const sc = r.status === 'critical' ? 'danger' : r.status === 'warning' ? 'warn' : 'accent';

  const vitals = [
    { label: 'Heart Rate', value: `${r.heartRate || '--'} bpm`, icon: Heart, color: 'text-danger-500' },
    { label: 'Blood Pressure', value: r.bloodPressureSys ? `${r.bloodPressureSys}/${r.bloodPressureDia}` : '--', icon: Thermometer, color: 'text-primary-500' },
    { label: 'Daily Steps', value: r.dailySteps ?? '--', icon: Footprints, color: 'text-accent-500' },
    { label: 'Gait Speed', value: r.gaitSpeed ? `${r.gaitSpeed} m/s` : '--', icon: Footprints, color: 'text-warn-500' },
  ];

  const trendData = trends?.dates?.map((d, i) => ({
    date: d?.slice(5) || '',
    heartRate: trends.heartRate?.[i] || null,
    sleep: trends.sleepDuration?.[i] || null,
    steps: trends.dailySteps?.[i] || null,
  })).filter(item => item.date) || [];

  return (
    <div className="animate-fade-in max-w-7xl mx-auto">
      <button onClick={() => navigate('/residents')} className="btn-ghost text-xs mb-5 flex items-center gap-2 pl-0">
        <ArrowLeft size={14} /> Back to Residents
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Card */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 -mr-8 -mt-8 rounded-full gradient-primary`} />
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-500 font-bold text-2xl flex items-center justify-center flex-shrink-0 shadow-glow-primary">
                {r.fullName?.split(' ').map((n) => n[0]).join('')}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-1">
                  <h2 className="text-2xl font-black text-surface-800 dark:text-white">{r.fullName}</h2>
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full status-${sc === 'warn' ? 'warning' : sc === 'danger' ? 'critical' : 'stable'} shadow-sm`}>
                    {r.status?.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm font-medium text-surface-500">
                  Room <span className="text-surface-700 dark:text-surface-300 font-bold">{r.roomNumber}</span> · Age {r.age} · {r.gender}
                </p>
                <div className="flex items-center gap-4 mt-2">
                   <p className="text-[11px] text-surface-400 font-semibold tracking-wider uppercase">NHS: {r.nhsNumber || 'PRIVATE'}</p>
                   <p className="text-[11px] text-surface-400 font-semibold tracking-wider uppercase">Adm: {r.admissionDate ? new Date(r.admissionDate).toLocaleDateString('en-GB') : 'N/A'}</p>
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3 p-4 bg-surface-50 dark:bg-surface-800/50 rounded-xl border border-surface-200/50 dark:border-surface-700/50">
               <div className="w-10 h-10 rounded-lg bg-white dark:bg-surface-700 flex items-center justify-center text-primary-500 shadow-sm"><Brain size={20} /></div>
               <div>
                  <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest">Active Diagnosis</p>
                  <p className="text-sm font-bold text-surface-700 dark:text-surface-200">{r.condition || 'Routine Monitoring'}</p>
               </div>
            </div>
          </motion.div>

          {/* Vitals */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {vitals.map((v, i) => (
              <motion.div key={v.label} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                className="glass-card p-5 text-center group hover:border-primary-500/30 transition-all duration-300">
                <div className={`w-10 h-10 rounded-full mx-auto mb-3 flex items-center justify-center bg-surface-50 dark:bg-surface-700 group-hover:scale-110 transition-transform`}>
                  <v.icon size={20} className={`${v.color}`} />
                </div>
                <div className="text-xl font-black text-surface-800 dark:text-white">{v.value}</div>
                <div className="text-[10px] text-surface-400 uppercase font-bold tracking-wider mt-1">{v.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Trends Chart */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card p-6">
            <div className="flex justify-between items-center mb-6">
               <h3 className="font-bold text-sm text-surface-800 dark:text-white flex items-center gap-2">📊 Biometric Trends (7 Days)</h3>
               <div className="flex gap-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-surface-500"><div className="w-2 h-2 rounded-full bg-danger-500"></div> HR</div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-surface-500"><div className="w-2 h-2 rounded-full bg-primary-500"></div> Sleep</div>
               </div>
            </div>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fontWeight: 600 }} stroke="#9aabb8" axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fontWeight: 600 }} stroke="#9aabb8" axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Line type="monotone" dataKey="heartRate" stroke="#c0392b" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} name="HR (bpm)" />
                  <Line type="monotone" dataKey="sleep" stroke="#1a4f8a" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} name="Sleep (hrs)" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center bg-surface-50 dark:bg-surface-800/50 rounded-xl border border-dashed border-surface-300 dark:border-surface-700">
                <p className="text-sm text-surface-400 font-medium">Insufficient trend data available</p>
              </div>
            )}
          </motion.div>

          {/* Medical Info */}
          <div className="glass-card p-6">
            <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-5 flex items-center gap-2">💊 Clinical Background</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1">
                <span className="label-field">Medical History</span>
                <p className="text-surface-600 dark:text-surface-300 leading-relaxed font-medium bg-surface-50 dark:bg-surface-800/30 p-3 rounded-lg min-h-[60px]">{r.medicalHistory || 'No significant history recorded'}</p>
              </div>
              <div className="space-y-1">
                <span className="label-field">Allergies</span>
                <p className="text-danger-500 font-bold bg-danger-50 dark:bg-danger-900/10 p-3 rounded-lg min-h-[60px]">{r.allergies || 'No known allergies'}</p>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <span className="label-field">Current Medications</span>
                <p className="text-surface-600 dark:text-surface-300 leading-relaxed font-medium bg-primary-50/30 dark:bg-primary-900/10 p-3 rounded-lg border border-primary-100 dark:border-primary-900/30">{r.medications || 'No current medications'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* AI Insights */}
          <motion.div initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 border-t-4 border-t-primary-500">
            <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-1 flex items-center gap-2">
              <Brain size={18} className="text-primary-500" /> AI Clinical Intelligence
            </h3>
            <p className="text-[11px] text-surface-400 font-medium mb-5">Automated wellness assessment</p>
            
            {insights ? (
              <>
                <div className="flex items-center justify-between mb-6 bg-primary-50 dark:bg-primary-900/20 p-4 rounded-xl border border-primary-100 dark:border-primary-900/30">
                  <div className="text-center">
                    <div className="text-3xl font-black text-primary-600 dark:text-primary-400 leading-none">{insights.wellnessScore}</div>
                    <div className="text-[10px] text-primary-500 font-bold uppercase tracking-widest mt-1">Score</div>
                  </div>
                  <div className="w-px h-10 bg-primary-200 dark:bg-primary-800"></div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-primary-600 dark:text-primary-400 leading-none">{insights.biologicalAge}</div>
                    <div className="text-[10px] text-primary-500 font-bold uppercase tracking-widest mt-1">Bio Age</div>
                  </div>
                </div>
                
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {insights.insights?.length > 0 ? insights.insights.map((ins, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                      className={`p-4 rounded-xl border-l-4 shadow-sm text-xs ${
                        ins.severity === 'critical' ? 'bg-danger-50/50 dark:bg-danger-900/10 border-l-danger-500' : 
                        ins.severity === 'warning' ? 'bg-warn-50/50 dark:bg-warn-900/10 border-l-warn-500' : 
                        'bg-accent-50/50 dark:bg-accent-900/10 border-l-accent-500'
                      }`}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{ins.icon}</span>
                        <span className="font-bold text-surface-800 dark:text-white uppercase tracking-wider text-[10px]">{ins.title}</span>
                      </div>
                      <p className="text-surface-600 dark:text-surface-400 leading-relaxed font-medium mb-3">{ins.message}</p>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${ins.confidence}%` }} />
                        </div>
                        <span className="text-[10px] font-black text-surface-400">{ins.confidence}%</span>
                      </div>
                    </motion.div>
                  )) : (
                    <div className="text-center py-8">
                       <p className="text-sm text-surface-400 font-medium italic">No wellness flags detected</p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                 <div className="w-12 h-12 bg-surface-100 dark:bg-surface-800 rounded-full flex items-center justify-center text-surface-400 mb-3"><Brain size={24} /></div>
                 <p className="text-sm text-surface-400 font-medium">Processing health metrics...</p>
              </div>
            )}
          </motion.div>

          {/* Symptoms */}
          <div className="glass-card p-6">
            <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 flex items-center gap-2">🚩 Active Indicators</h3>
            {r.symptoms?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {r.symptoms.map((s) => (
                  <span key={s} className="text-[10px] font-black bg-danger-50 text-danger-500 border border-danger-200 px-3 py-1.5 rounded-lg shadow-sm">
                    {s.toUpperCase()}
                  </span>
                ))}
              </div>
            ) : (
              <div className="bg-accent-50/30 dark:bg-accent-900/10 p-4 rounded-xl border border-dashed border-accent-200 dark:border-accent-700 flex items-center justify-center">
                 <p className="text-xs text-accent-600 dark:text-accent-400 font-bold uppercase tracking-widest">No Active Symptoms</p>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="glass-card p-6">
            <h3 className="font-bold text-sm text-surface-800 dark:text-white mb-4 flex items-center gap-2">📝 Clinical Observations</h3>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 mb-6 custom-scrollbar">
              {data.notes?.length > 0 ? data.notes.map((n) => (
                <div key={n.id} className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200/50 dark:border-surface-700/50 relative">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-[10px] text-primary-500 uppercase tracking-wider">{n.authorName}</span>
                    <span className="text-[9px] font-black px-2 py-0.5 rounded bg-surface-200 dark:bg-surface-700 text-surface-500 uppercase">{n.category}</span>
                  </div>
                  <p className="text-xs text-surface-600 dark:text-surface-300 leading-relaxed font-medium">{n.content}</p>
                  <p className="text-[9px] text-surface-400 mt-2 font-semibold">{new Date(n.createdAt).toLocaleString('en-GB')}</p>
                </div>
              )) : (
                <div className="text-center py-6">
                   <p className="text-xs text-surface-400 font-medium italic">No clinical observations recorded</p>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <input 
                className="input-field text-xs flex-1 bg-white dark:bg-surface-900" 
                placeholder="Type observation..." 
                value={noteText} 
                onChange={(e) => setNoteText(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && addNote()} 
              />
              <button onClick={addNote} className="btn-primary py-2 px-4 shadow-glow-primary">
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
