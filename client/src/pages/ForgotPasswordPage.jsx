import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Mail, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Enter your email');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent!');
      if (data.previewUrl) console.log('📧 Preview email:', data.previewUrl);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-100 dark:bg-surface-900 p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center text-white"><Heart size={18} /></div>
          <span className="font-bold text-lg text-surface-800 dark:text-white">Resident Care House</span>
        </div>
        <div className="glass-card p-8">
          {sent ? (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-accent-50 text-accent-500 flex items-center justify-center mx-auto mb-4 text-2xl">✉️</div>
              <h2 className="text-xl font-bold text-surface-800 dark:text-white mb-2">Check your email</h2>
              <p className="text-sm text-surface-500 mb-6">We've sent a password reset link to <strong>{email}</strong></p>
              <Link to="/login" className="btn-primary inline-flex items-center gap-2"><ArrowLeft size={16} /> Back to Login</Link>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-bold text-surface-800 dark:text-white mb-1">Forgot Password?</h2>
              <p className="text-sm text-surface-500 mb-6">Enter your email for a reset link</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><label className="label-field">Email</label><input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" /></div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? 'Sending...' : 'Send Reset Link'}</button>
              </form>
              <p className="text-xs text-surface-400 text-center mt-4"><Link to="/login" className="text-primary-500 font-semibold">Back to Login</Link></p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
