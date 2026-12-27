import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User as UserIcon, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, register, loading } = useAuth();
  const [mode, setMode] = useState('login'); // login | register | forgot | reset
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    token: '',
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        navigate(user.role === 'admin' ? '/admin' : '/account');
      } else if (mode === 'register') {
        await register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        });
        navigate('/account');
      } else if (mode === 'forgot') {
        const res = await api.post('/auth/forgot-password', { email: form.email });
        setMessage(
          res.data.resetToken
            ? `Reset token (dev mode): ${res.data.resetToken}`
            : res.data.message
        );
        setMode('reset');
      } else if (mode === 'reset') {
        await api.post('/auth/reset-password', {
          token: form.token,
          password: form.password,
        });
        setMessage('Password updated! You can now sign in.');
        setMode('login');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-6">
        <div className="text-center space-y-1">
          <h1 className="font-display text-2xl font-bold text-text-main">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create Your Account'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'reset' && 'Reset Password'}
          </h1>
          <p className="text-xs text-text-muted">SHOPPING FOR YOU</p>
        </div>

        <div className="flex rounded-full bg-bg p-1 border border-border text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 py-2 rounded-full transition-colors ${
              mode === 'login'
                ? 'bg-primary text-primary-contrast'
                : 'text-text-muted'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 py-2 rounded-full transition-colors ${
              mode === 'register'
                ? 'bg-primary text-primary-contrast'
                : 'text-text-muted'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">
            {error}
          </p>
        )}
        {message && (
          <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3 break-all">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full Name"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-bg border border-border text-sm"
                />
              </div>
              <div className="relative">
                <Phone className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Mobile Number (Optional)"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-bg border border-border text-sm"
                />
              </div>
            </>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <div className="relative">
              <Mail className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email Address"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-bg border border-border text-sm"
              />
            </div>
          )}

          {mode === 'reset' && (
            <input
              type="text"
              required
              value={form.token}
              onChange={(e) => setForm({ ...form, token: e.target.value })}
              placeholder="Reset Token"
              className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-sm"
            />
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <div className="relative">
              <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={mode === 'reset' ? 'New Password (min 6 chars)' : 'Password'}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-bg border border-border text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dark text-primary-contrast font-semibold text-sm transition-colors disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : mode === 'forgot'
              ? 'Send Reset Token'
              : 'Reset Password'}
          </button>
        </form>

        {mode === 'login' && (
          <button
            type="button"
            onClick={() => setMode('forgot')}
            className="w-full text-center text-xs font-semibold text-primary-dark hover:underline"
          >
            Forgot your password?
          </button>
        )}
      </div>
    </div>
  );
}
