import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card">
      <h2 className="text-2xl font-bold mb-1 text-center">Sign In</h2>
      <p className="text-slate-500 text-sm text-center mb-6">Smart PCB Fault Detection System</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-slate-400 mb-1 block">Email</label>
          <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="admin@pcbsentinel.ai" />
        </div>
        <div>
          <label className="text-sm text-slate-400 mb-1 block">Password</label>
          <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
        </div>
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm text-sentinel-cyan hover:underline">Forgot password?</Link>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <p className="text-center text-sm text-slate-500 mt-6">
        No account? <Link to="/register" className="text-sentinel-cyan hover:underline">Register</Link>
      </p>
      <p className="text-xs text-slate-600 text-center mt-4">
        Demo: admin@pcbsentinel.ai / admin123
      </p>
    </div>
  );
}
