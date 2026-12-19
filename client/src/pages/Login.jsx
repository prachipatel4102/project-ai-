import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        navigate(u.role === 'ADMIN' ? '/admin' : '/');
      } else {
        await register(name, email, password, phone);
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="card-warm p-8 space-y-6">
        <div className="text-center">
          <h1 className="font-serif text-3xl font-bold text-maroon">
            {mode === 'login' ? 'Welcome Back' : 'Join Giftora'}
          </h1>
          <p className="text-sm text-charcoal/70 mt-1">
            {mode === 'login'
              ? 'Sign in to manage your gifts, dates & orders'
              : 'Create an account for personalized gifting'}
          </p>
        </div>

        <div className="flex rounded-full bg-cream-dark p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${
              mode === 'login' ? 'bg-maroon text-cream shadow-sm' : 'text-maroon'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${
              mode === 'signup' ? 'bg-maroon text-cream shadow-sm' : 'text-maroon'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-maroon mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm focus:outline-none focus:border-maroon"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-maroon mb-1">Phone (optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm focus:outline-none focus:border-maroon"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-maroon mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm focus:outline-none focus:border-maroon"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-maroon mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm focus:outline-none focus:border-maroon"
            />
          </div>

          <button type="submit" disabled={loading} className="w-full btn-primary py-3">
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="border-t border-gold/20 pt-4 space-y-2">
          <p className="text-xs text-center text-charcoal/60 font-medium">Quick Demo Accounts</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fillDemo('ananya@example.com', 'Customer@123')}
              className="flex-1 text-xs py-2 px-3 rounded-xl bg-cream-dark text-maroon font-medium hover:bg-gold/20"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@giftora.in', 'Admin@123')}
              className="flex-1 text-xs py-2 px-3 rounded-xl bg-cream-dark text-maroon font-medium hover:bg-gold/20"
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
