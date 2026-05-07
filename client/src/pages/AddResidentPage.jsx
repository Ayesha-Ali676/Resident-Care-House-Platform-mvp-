import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Stethoscope, Moon, Brain, Leaf, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const steps = [
  { id: 1, label: 'Personal', icon: User },
  { id: 2, label: 'Clinical', icon: Stethoscope },
  { id: 3, label: 'Sleep & Activity', icon: Moon },
  { id: 4, label: 'Cognitive', icon: Brain },
  { id: 5, label: 'Environment', icon: Leaf },
];

const symptoms = ['Confusion / Disorientation','Shortness of Breath','Chest Pain','Dizziness / Falls','Loss of Appetite','Fatigue / Low Energy','Memory Loss','Swollen Limbs','Fever / High Temperature','Skin Changes','Difficulty Walking','Mood Changes'];

const init = { fullName:'',age:'',gender:'',roomNumber:'',nhsNumber:'',admissionDate:'',bloodPressureSys:'',bloodPressureDia:'',heartRate:'',bmi:'',glucoseLevel:'',cholesterol:'',medications:'',medicalHistory:'',symptoms:[],sleepTime:'',wakeTime:'',nightAwakenings:'',restlessSleep:'',dailySteps:'',gaitSpeed:'',balanceIssues:'',mobilityNotes:'',mealBreakfast:'',mealLunch:'',mealDinner:'',readingTime:'',puzzleActivity:'',appUsage:'',callsPerDay:'',visitsPerWeek:'',timeOutsideRoom:'',staffInteraction:'',airQualityPm:'',co2Level:'',sunlightExposure:'',indoorLighting:'',screenTimeNight:'' };

export default function AddResidentPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(init);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const toggleSym = (s) => setForm((p) => ({ ...p, symptoms: p.symptoms.includes(s) ? p.symptoms.filter((x) => x !== s) : [...p.symptoms, s] }));

  const submit = async () => {
    if (!form.fullName) return toast.error('Name is required');
    setLoading(true);
    try {
      await api.post('/residents', form);
      toast.success('Resident added!');
      navigate('/residents');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setLoading(false);
  };

  const F = ({ label, children, required }) => (
    <div><label className="label-field">{label}{required && <span className="text-danger-500"> *</span>}</label>{children}</div>
  );

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Steps */}
      <div className="glass-card p-4 mb-6">
        <div className="flex justify-between">
          {steps.map((s) => (
            <button key={s.id} onClick={() => setStep(s.id)} className="flex flex-col items-center gap-1.5 flex-1 group">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm transition-all duration-300 ${step === s.id ? 'bg-primary-500 text-white shadow-glow-primary ring-4 ring-primary-500/20' : step > s.id ? 'bg-accent-500 text-white' : 'bg-surface-200 dark:bg-surface-700 text-surface-500'}`}>
                {step > s.id ? <Check size={16} /> : <s.icon size={16} />}
              </div>
              <span className="text-[10px] font-medium text-surface-500 hidden sm:block">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card overflow-hidden">
        <div className="gradient-primary px-6 py-4 flex justify-between items-center">
          <h2 className="text-white font-bold text-base flex items-center gap-2">{steps[step-1].label}</h2>
          <span className="text-primary-200 text-xs">Step {step} of 5</span>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div className="grid grid-cols-2 gap-4">
              <F label="Full Name" required><input className="input-field" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Margaret Thompson" /></F>
              <F label="Age" required><input className="input-field" type="number" value={form.age} onChange={(e) => set('age', e.target.value)} placeholder="78" /></F>
              <F label="Gender"><select className="input-field" value={form.gender} onChange={(e) => set('gender', e.target.value)}><option value="">Select</option><option>Male</option><option>Female</option><option>Non-binary</option></select></F>
              <F label="Room Number"><input className="input-field" value={form.roomNumber} onChange={(e) => set('roomNumber', e.target.value)} placeholder="A-12" /></F>
              <F label="NHS Number"><input className="input-field" value={form.nhsNumber} onChange={(e) => set('nhsNumber', e.target.value)} placeholder="000 000 0000" /></F>
              <F label="Admission Date"><input className="input-field" type="date" value={form.admissionDate} onChange={(e) => set('admissionDate', e.target.value)} /></F>
            </div>
          )}
          {step === 2 && (
            <div>
              <p className="label-field mb-3">📊 Vital Signs</p>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <F label="Systolic BP"><input className="input-field" type="number" value={form.bloodPressureSys} onChange={(e) => set('bloodPressureSys', e.target.value)} placeholder="120" /></F>
                <F label="Diastolic BP"><input className="input-field" type="number" value={form.bloodPressureDia} onChange={(e) => set('bloodPressureDia', e.target.value)} placeholder="80" /></F>
                <F label="Heart Rate"><input className="input-field" type="number" value={form.heartRate} onChange={(e) => set('heartRate', e.target.value)} placeholder="72" /></F>
                <F label="BMI"><input className="input-field" type="number" step="0.1" value={form.bmi} onChange={(e) => set('bmi', e.target.value)} placeholder="24.5" /></F>
                <F label="Glucose"><input className="input-field" type="number" step="0.1" value={form.glucoseLevel} onChange={(e) => set('glucoseLevel', e.target.value)} placeholder="5.4" /></F>
                <F label="Cholesterol"><input className="input-field" type="number" step="0.1" value={form.cholesterol} onChange={(e) => set('cholesterol', e.target.value)} placeholder="4.8" /></F>
              </div>
              <p className="label-field mb-3">💊 Medical</p>
              <div className="space-y-3 mb-5">
                <F label="Medications"><textarea className="input-field min-h-[60px]" value={form.medications} onChange={(e) => set('medications', e.target.value)} placeholder="List medications..." /></F>
                <F label="Medical History"><textarea className="input-field min-h-[60px]" value={form.medicalHistory} onChange={(e) => set('medicalHistory', e.target.value)} placeholder="Conditions..." /></F>
              </div>
              <p className="label-field mb-3">🔴 Symptoms</p>
              <div className="flex flex-wrap gap-2">
                {symptoms.map((s) => (
                  <button key={s} onClick={() => toggleSym(s)} className={`text-xs px-3 py-1.5 rounded-full border transition-all ${form.symptoms.includes(s) ? 'bg-primary-500 text-white border-primary-500' : 'border-surface-300 dark:border-surface-600 text-surface-500 hover:border-primary-400'}`}>
                    {form.symptoms.includes(s) && '✓ '}{s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {step === 3 && (
            <div>
              <p className="label-field mb-3">🌙 Sleep</p>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <F label="Sleep Time"><input className="input-field" type="time" value={form.sleepTime} onChange={(e) => set('sleepTime', e.target.value)} /></F>
                <F label="Wake Time"><input className="input-field" type="time" value={form.wakeTime} onChange={(e) => set('wakeTime', e.target.value)} /></F>
                <F label="Night Awakenings"><input className="input-field" type="number" value={form.nightAwakenings} onChange={(e) => set('nightAwakenings', e.target.value)} placeholder="2" /></F>
                <F label="Restlessness"><select className="input-field" value={form.restlessSleep} onChange={(e) => set('restlessSleep', e.target.value)}><option value="">Select</option><option>None</option><option>Mild</option><option>Moderate</option><option>Severe</option></select></F>
              </div>
              <p className="label-field mb-3">🚶 Mobility</p>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <F label="Daily Steps"><input className="input-field" type="number" value={form.dailySteps} onChange={(e) => set('dailySteps', e.target.value)} placeholder="1500" /></F>
                <F label="Gait Speed (m/s)"><input className="input-field" type="number" step="0.01" value={form.gaitSpeed} onChange={(e) => set('gaitSpeed', e.target.value)} placeholder="0.8" /></F>
                <F label="Balance Issues"><select className="input-field" value={form.balanceIssues} onChange={(e) => set('balanceIssues', e.target.value)}><option value="">Select</option><option>None</option><option>Minor sway</option><option>Frequent instability</option><option>Fall risk — high</option></select></F>
                <F label="Mobility Notes"><input className="input-field" value={form.mobilityNotes} onChange={(e) => set('mobilityNotes', e.target.value)} placeholder="Uses walking frame" /></F>
              </div>
              <p className="label-field mb-3">🍽 Meals</p>
              <div className="grid grid-cols-3 gap-4">
                <F label="Breakfast"><input className="input-field" type="time" value={form.mealBreakfast} onChange={(e) => set('mealBreakfast', e.target.value)} /></F>
                <F label="Lunch"><input className="input-field" type="time" value={form.mealLunch} onChange={(e) => set('mealLunch', e.target.value)} /></F>
                <F label="Dinner"><input className="input-field" type="time" value={form.mealDinner} onChange={(e) => set('mealDinner', e.target.value)} /></F>
              </div>
            </div>
          )}
          {step === 4 && (
            <div>
              <p className="label-field mb-3">🧠 Cognitive</p>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <F label="Reading (hrs/day)"><input className="input-field" type="number" step="0.5" value={form.readingTime} onChange={(e) => set('readingTime', e.target.value)} placeholder="1.5" /></F>
                <F label="Puzzle Activity"><select className="input-field" value={form.puzzleActivity} onChange={(e) => set('puzzleActivity', e.target.value)}><option value="">Select</option><option>Daily</option><option>Several times/week</option><option>Rarely</option><option>Never</option></select></F>
                <F label="App Usage (hrs/day)"><input className="input-field" type="number" step="0.5" value={form.appUsage} onChange={(e) => set('appUsage', e.target.value)} placeholder="0.5" /></F>
              </div>
              <p className="label-field mb-3">🤝 Social</p>
              <div className="grid grid-cols-2 gap-4">
                <F label="Calls/Day"><input className="input-field" type="number" value={form.callsPerDay} onChange={(e) => set('callsPerDay', e.target.value)} placeholder="2" /></F>
                <F label="Visits/Week"><input className="input-field" type="number" value={form.visitsPerWeek} onChange={(e) => set('visitsPerWeek', e.target.value)} placeholder="3" /></F>
                <F label="Time Outside Room (hrs)"><input className="input-field" type="number" step="0.5" value={form.timeOutsideRoom} onChange={(e) => set('timeOutsideRoom', e.target.value)} placeholder="4" /></F>
                <F label="Staff Interaction"><select className="input-field" value={form.staffInteraction} onChange={(e) => set('staffInteraction', e.target.value)}><option value="">Select</option><option>Very engaged</option><option>Moderate</option><option>Low</option><option>Withdrawn</option></select></F>
              </div>
            </div>
          )}
          {step === 5 && (
            <div>
              <p className="label-field mb-3">🌫 Air Quality</p>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <F label="PM2.5 (μg/m³)"><input className="input-field" type="number" step="0.1" value={form.airQualityPm} onChange={(e) => set('airQualityPm', e.target.value)} placeholder="12.5" /></F>
                <F label="CO₂ (ppm)"><input className="input-field" type="number" value={form.co2Level} onChange={(e) => set('co2Level', e.target.value)} placeholder="600" /></F>
              </div>
              <p className="label-field mb-3">☀️ Lighting</p>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <F label="Sunlight (hrs/day)"><input className="input-field" type="number" step="0.5" value={form.sunlightExposure} onChange={(e) => set('sunlightExposure', e.target.value)} placeholder="1.5" /></F>
                <F label="Indoor Lighting"><select className="input-field" value={form.indoorLighting} onChange={(e) => set('indoorLighting', e.target.value)}><option value="">Select</option><option>Bright</option><option>Adequate</option><option>Dim</option><option>Very poor</option></select></F>
                <F label="Screen Time after 9pm (hrs)"><input className="input-field" type="number" step="0.5" value={form.screenTimeNight} onChange={(e) => set('screenTimeNight', e.target.value)} placeholder="1" /></F>
              </div>
              <div className="bg-primary-50 dark:bg-primary-900/20 rounded-lg p-4 border border-primary-200 dark:border-primary-700">
                <p className="text-xs font-bold text-primary-500 mb-2">📋 Review Summary</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><span className="text-surface-400 uppercase text-[10px] font-semibold block">Name</span><span className="text-surface-700 dark:text-surface-300 font-medium">{form.fullName || '—'}</span></div>
                  <div><span className="text-surface-400 uppercase text-[10px] font-semibold block">Age / Gender</span><span className="text-surface-700 dark:text-surface-300 font-medium">{form.age || '—'} / {form.gender || '—'}</span></div>
                  <div><span className="text-surface-400 uppercase text-[10px] font-semibold block">Room</span><span className="text-surface-700 dark:text-surface-300 font-medium">{form.roomNumber || '—'}</span></div>
                  <div><span className="text-surface-400 uppercase text-[10px] font-semibold block">Symptoms</span><span className="text-surface-700 dark:text-surface-300 font-medium">{form.symptoms.length} selected</span></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center px-6 py-4 bg-surface-50 dark:bg-surface-800/50 border-t border-surface-200 dark:border-surface-700">
          <button onClick={() => setStep((p) => Math.max(1, p - 1))} disabled={step === 1} className="btn-outline text-xs flex items-center gap-1 disabled:opacity-40"><ChevronLeft size={14} /> Back</button>
          <div className="flex gap-1.5">{steps.map((s) => <div key={s.id} className={`w-2 h-2 rounded-full ${step === s.id ? 'bg-primary-500' : 'bg-surface-300 dark:bg-surface-600'}`} />)}</div>
          {step < 5 ? (
            <button onClick={() => setStep((p) => Math.min(5, p + 1))} className="btn-primary text-xs flex items-center gap-1">Next <ChevronRight size={14} /></button>
          ) : (
            <button onClick={submit} disabled={loading} className="btn-accent text-xs flex items-center gap-1 disabled:opacity-50">{loading ? 'Submitting...' : 'Submit & Analyse'}</button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
