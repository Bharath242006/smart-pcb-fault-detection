import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.forgotPassword(email);
      toast.success(res.data.message);
      setSent(true);
    } catch {
      toast.error('Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card">
      <h2 className="text-2xl font-bold mb-2 text-center">Reset Password</h2>
      <p className="text-slate-500 text-sm text-center mb-6">Enter your email to receive reset instructions</p>
      {sent ? (
        <p className="text-center text-sentinel-cyan">Check your inbox (demo mode uses default credentials).</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" className="input-field" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}
      <p className="text-center text-sm text-slate-500 mt-6">
        <Link to="/login" className="text-sentinel-cyan hover:underline">Back to Login</Link>
      </p>
    </div>
  );
}
