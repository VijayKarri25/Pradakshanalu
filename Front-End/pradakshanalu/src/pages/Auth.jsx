import { useState } from 'react';
import { authApi } from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

export default function Auth({ onLogin }) {
  const [view, setView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [loading, setLoading] = useState(false);

  const showMessage = (text, type = 'info') => {
    setMessage(text);
    setMessageType(type);
  };

  const switchView = (v) => {
    setView(v);
    setMessage('');
    setMessageType('info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      if (view === 'login') {
        const res = await authApi.login({ email, password });
        localStorage.setItem('jwt_token', res.data.token);
        onLogin();
      } else if (view === 'register') {
        const finalUsername = username.trim() || email.split('@')[0];
        await authApi.register({ username: finalUsername, email, password });
        showMessage('Registration successful! Please sign in.', 'success');
        setView('login');
      } else if (view === 'forgot') {
        await authApi.forgotPassword(email);
        showMessage('Check your Eclipse Console for the Reset Token.', 'success');
        setView('reset');
      } else if (view === 'reset') {
        await authApi.resetPassword(token, password);
        showMessage('Password reset successfully! Please sign in.', 'success');
        setView('login');
      }
    } catch (error) {
      const errorMsg =
        typeof error.response?.data === 'string'
          ? error.response.data
          : error.response?.data?.message || 'An error occurred. Please try again.';
      showMessage(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 rounded-xl border bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none transition-all duration-200 focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 border-gray-200 dark:border-gray-700';

  const submitLabel = {
    login: 'Sign In',
    register: 'Create Account',
    forgot: 'Send Reset Link',
    reset: 'Reset Password',
  }[view];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50/50 to-emerald-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 flex items-center justify-center p-4">

      {/* Decorative background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Mandala rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-orange-200/30 dark:border-amber-800/20" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-orange-200/20 dark:border-amber-700/15" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-orange-300/20 dark:border-amber-600/10" />

        {/* Warm glow top-right */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-orange-300/20 to-transparent rounded-full blur-3xl dark:from-amber-900/20" />
        {/* Cool glow bottom-left */}
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-emerald-300/15 to-transparent rounded-full blur-3xl dark:from-emerald-900/15" />

        {/* Floating decorative dots */}
        <div className="absolute top-[15%] left-[10%] w-2 h-2 rounded-full bg-orange-400/40 dark:bg-amber-500/30 animate-float-slow" />
        <div className="absolute top-[25%] right-[15%] w-1.5 h-1.5 rounded-full bg-amber-400/30 dark:bg-amber-400/20 animate-float-medium" />
        <div className="absolute bottom-[30%] left-[20%] w-1.5 h-1.5 rounded-full bg-emerald-400/30 dark:bg-emerald-500/20 animate-float-fast" />
        <div className="absolute bottom-[20%] right-[10%] w-2 h-2 rounded-full bg-orange-300/30 dark:bg-orange-500/15 animate-float-slow" />
      </div>

      <div className="relative z-10 w-full max-w-md">

        {/* Theme toggle */}
        <div className="flex justify-end mb-4">
          <ThemeToggle />
        </div>

        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          {/* Om symbol */}
          <div className="text-5xl mb-3 drop-shadow-lg" aria-hidden="true">ॐ</div>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-800 dark:text-amber-50 tracking-tight">
            Pradakshanalu
          </h1>
          <div className="flex items-center justify-center gap-3 mt-2">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-orange-400 dark:to-amber-600" />
            <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold tracking-wide uppercase">
              Divine Circumambulation Tracker
            </p>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-orange-400 dark:to-amber-600" />
          </div>
        </div>

        {/* Main Card */}
        <div className="relative bg-white/70 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl shadow-2xl shadow-orange-900/5 dark:shadow-black/30 p-7 sm:p-8 border border-white/60 dark:border-gray-700/50 animate-slide-up">

          {/* Golden top accent line */}
          <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-orange-400 dark:via-amber-500 to-transparent" aria-hidden="true" />

          {/* View title */}
          <p className="text-xs font-bold text-orange-600 dark:text-amber-400 uppercase tracking-widest mb-5">
            {view === 'login' && 'Sign In to Your Account'}
            {view === 'register' && 'Create New Account'}
            {view === 'forgot' && 'Recover Your Account'}
            {view === 'reset' && 'Set New Password'}
          </p>

          {/* Alert messages */}
          {message && (
            <div
              className={`mb-5 p-3.5 rounded-xl text-sm font-medium border animate-fade-in ${
                messageType === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800/50'
                  : messageType === 'error'
                  ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800/50'
                  : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800/50'
              }`}
              role="alert"
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {view === 'register' && (
              <div>
                <label htmlFor="username" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 ml-1">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  placeholder="e.g. Devotee123"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  className={inputClass}
                />
              </div>
            )}

            {view !== 'reset' && (
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 ml-1">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete={view === 'register' ? 'email' : view === 'login' ? 'email' : 'email'}
                  className={inputClass}
                />
              </div>
            )}

            {view !== 'forgot' && (
              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 ml-1">
                  {view === 'reset' ? 'New Password' : 'Password'}
                </label>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={
                    view === 'register' ? 'new-password' : view === 'reset' ? 'new-password' : 'current-password'
                  }
                  className={inputClass}
                />
              </div>
            )}

            {view === 'reset' && (
              <div>
                <label htmlFor="token" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 ml-1">
                  Reset Token
                </label>
                <input
                  id="token"
                  type="text"
                  placeholder="Paste the token from your console"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  required
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 via-orange-500 to-amber-500 dark:from-amber-600 dark:via-amber-500 dark:to-orange-500 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25 dark:shadow-amber-500/15 hover:shadow-xl hover:shadow-orange-500/30 dark:hover:shadow-amber-500/20 transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <>
                  <span>{submitLabel}</span>
                  <span className="text-lg">🪷</span>
                </>
              )}
            </button>
          </form>

          {/* Footer links */}
          <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700/50 flex flex-col items-center gap-3 text-sm">

            {(view === 'login' || view === 'forgot') && (
              <button
                onClick={() => switchView(view === 'login' ? 'forgot' : 'login')}
                className="text-orange-600 dark:text-amber-400 hover:underline font-semibold transition-colors"
              >
                {view === 'login' ? 'Forgot password?' : '← Back to Sign In'}
              </button>
            )}

            {(view === 'login' || view === 'register') && (
              <p className="text-gray-500 dark:text-gray-400">
                {view === 'login' ? "Don't have an account?" : 'Already have an account?'}
                <button
                  onClick={() => switchView(view === 'login' ? 'register' : 'login')}
                  className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline ml-1 transition-colors"
                >
                  {view === 'login' ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            )}

            {view === 'reset' && (
              <button
                onClick={() => switchView('login')}
                className="text-gray-500 dark:text-gray-400 hover:underline font-medium transition-colors"
              >
                ← Back to Sign In
              </button>
            )}
          </div>
        </div>

        {/* Bottom lotus decoration */}
        <div className="flex justify-center items-center gap-2 mt-6 text-gray-300 dark:text-gray-700" aria-hidden="true">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-300 dark:bg-amber-700" />
          <span className="text-lg">🪷</span>
          <span className="text-xs font-semibold text-gray-400 dark:text-gray-600 tracking-widest uppercase">
            Hari Om
          </span>
          <span className="text-lg">🪷</span>
          <span className="w-1.5 h-1.5 rounded-full bg-orange-300 dark:bg-amber-700" />
        </div>
      </div>
    </div>
  );
}