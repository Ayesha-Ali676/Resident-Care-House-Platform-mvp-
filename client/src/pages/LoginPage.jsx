import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Mail, Lock, Eye, EyeOff, ArrowRight, Shield, Clock, Activity } from 'lucide-react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen font-sans">
      {/* Left Panel */}
      <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
        className="hidden lg:flex flex-1 gradient-primary flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-accent-500 flex items-center justify-center text-white"><Heart size={20} /></div>
          <div>
            <div className="text-white font-extrabold text-lg">Resident Care House</div>
            <div className="text-primary-300 text-xs">Clinical Intelligence Platform</div>
          </div>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <h1 className="text-white text-[42px] font-black leading-tight mb-4">
            Smarter care.<br />Faster alerts.<br />Better outcomes.
          </h1>
          <p className="text-primary-300 text-base leading-relaxed max-w-sm">
            AI-powered symptom detection for UK care homes. Keeping residents safe around the clock.
          </p>
        </div>
        <div className="flex gap-8">
          {[['98%', 'Alert Accuracy', Shield], ['< 2min', 'Detection Time', Clock], ['NHS', 'Compliant', Activity]].map(([val, lab, Icon]) => (
            <div key={lab} className="text-center">
              <div className="text-accent-500 text-2xl font-extrabold">{val}</div>
              <div className="text-primary-300 text-xs mt-1">{lab}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Right Panel */}
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full lg:w-[440px] bg-surface-100 dark:bg-surface-900 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg bg-accent-500 flex items-center justify-center text-white"><Heart size={16} /></div>
            <span className="font-bold text-surface-800 dark:text-white">Resident Care House</span>
          </div>

          <div className="glass-card p-8">
            <h2 className="text-2xl font-extrabold text-surface-800 dark:text-white mb-1">Sign In</h2>
            <p className="text-sm text-surface-500 mb-7">Access your care portal</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-field">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-10" placeholder="your.name@carehouse.nhs.uk" />
                </div>
              </div>

              <div>
                <label className="label-field">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                  <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                    className="input-field pl-10 pr-10" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs">
                <label className="flex items-center gap-2 text-surface-500">
                  <input type="checkbox" className="rounded" /> Remember me
                </label>
                <Link to="/forgot-password" className="text-primary-500 hover:text-primary-600 font-medium">Forgot password?</Link>
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50">
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Sign In <ArrowRight size={16} /></>}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-surface-400">Don't have an account? <Link to="/register" className="text-primary-500 font-semibold">Register</Link></p>
            </div>
          </div>

          <p className="text-[11px] text-surface-400 text-center mt-4">🔒 NHS-compliant secure login. Data protected under UK GDPR.</p>

          {/* Demo credentials */}
          <div className="mt-4 p-3 rounded-lg bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-700">
            <p className="text-[10px] font-semibold text-accent-600 dark:text-accent-400 mb-1.5">DEMO CREDENTIALS</p>
            <div className="space-y-1">
              {[['Admin', 'admin@carehouse.nhs.uk', 'Admin@123'],['Nurse', 'sarah.nurse@carehouse.nhs.uk', 'Nurse@123'],['Family', 'family@example.com', 'Family@123']].map(([role, em, pw]) => (
                <button key={role} onClick={() => { setEmail(em); setPassword(pw); }} className="w-full text-left text-[10px] text-surface-600 dark:text-surface-300 hover:bg-accent-100 dark:hover:bg-accent-900/30 px-2 py-1 rounded transition-all">
                  <span className="font-semibold">{role}:</span> {em}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
