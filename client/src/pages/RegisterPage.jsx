import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Mail, Lock, User, ArrowRight } from 'lucide-react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '', role: 'caregiver' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email || !form.password) return toast.error('All fields required');
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-100 dark:bg-surface-900 p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center text-white"><Heart size={18} /></div>
          <span className="font-bold text-lg text-surface-800 dark:text-white">Resident Care House</span>
        </div>
        <div className="glass-card p-8">
          <h2 className="text-2xl font-extrabold text-surface-800 dark:text-white mb-1">Create Account</h2>
          <p className="text-sm text-surface-500 mb-6">Join the care platform</p>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-field">First Name</label><input className="input-field" value={form.firstName} onChange={(e) => set('firstName', e.target.value)} placeholder="Sarah" /></div>
              <div><label className="label-field">Last Name</label><input className="input-field" value={form.lastName} onChange={(e) => set('lastName', e.target.value)} placeholder="Mitchell" /></div>
            </div>
            <div><label className="label-field">Role</label>
              <select className="input-field" value={form.role} onChange={(e) => set('role', e.target.value)}>
                <option value="caregiver">Caregiver / Staff</option>
                <option value="family">Family Member</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div><label className="label-field">Email</label><input type="email" className="input-field" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@carehouse.nhs.uk" /></div>
            <div><label className="label-field">Password</label><input type="password" className="input-field" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Min 6 characters" /></div>
            <div><label className="label-field">Confirm Password</label><input type="password" className="input-field" value={form.confirmPassword} onChange={(e) => set('confirmPassword', e.target.value)} placeholder="••••••••" /></div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Create Account <ArrowRight size={16} /></>}
            </button>
          </form>
          <p className="text-xs text-surface-400 text-center mt-4">Already have an account? <Link to="/login" className="text-primary-500 font-semibold">Sign In</Link></p>
        </div>
      </motion.div>
    </div>
  );
}
