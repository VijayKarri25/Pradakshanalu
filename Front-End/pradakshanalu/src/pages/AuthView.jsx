import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Mail, KeyRound, Flower2 } from 'lucide-react';
import { authApi } from '../services/api';

export default function AuthView() {
  const navigate = useNavigate();
  const [view, setView] = useState('login'); 
  const [form, setForm] = useState({ email: '', password: '', username: '', token: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const updateForm = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (msg.type === 'error') setMsg({ text: '', type: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ text: '', type: '' }); 

    try {
      if (view === 'login') {
        const res = await authApi.login({ email: form.email, password: form.password });
        localStorage.setItem('jwt_token', res.data.token);
        navigate('/map'); // Fixed: uses router instead of missing prop
      } 
      else if (view === 'register') {
        await authApi.register({ 
          username: form.username || form.email.split('@')[0], 
          email: form.email, 
          password: form.password 
        });
        setMsg({ text: 'Account created! Please sign in.', type: 'success' });
        setView('login'); 
      } 
      else if (view === 'forgot') {
        await authApi.forgotPassword(form.email);
        setMsg({ 
          text: 'Check Eclipse Console for the Reset Token.', 
          type: 'info' 
        });
        setView('reset'); 
      } 
      else if (view === 'reset') {
        await authApi.resetPassword(form.token, form.password);
        setMsg({ text: 'Password updated! Please sign in.', type: 'success' });
        setView('login'); 
      }
    } catch (error) {
      const errorMsg = error.response?.data || error.message || "Network error. Please try again.";
      setMsg({ text: errorMsg, type: 'error' });
    }
  };

  const getViewTitle = () => {
    switch(view) {
      case 'login': return "Sign In";
      case 'register': return "Create Account";
      case 'forgot': return "Reset Password";
      case 'reset': return "Enter Token";
      default: return "Welcome";
    }
  };

  return (
    <div className="h-full w-full bg-gradient-to-br from-orange-100 via-white to-green-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        
        {/* Top Icon & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-saffron-500 text-white text-4xl shadow-glow mb-4 shadow-saffron-300/30">
            🪷
          </div>
          <h1 className="text-4xl font-devotional text-saffron-800 tracking-wide">Pradakshanalu</h1>
          <p className="text-gray-500 text-sm font-medium mt-1 tracking-wider">
            Divine Circumambulation Tracker
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 transition-all duration-300">
          
          {/* Alert Messages */}
          {msg.text && (
            <div className={`mb-6 p-3 rounded-xl text-sm font-medium border ${
              msg.type === 'error' ? 'bg-red-50 text-red-600 border-red-200 border-l-4 border-l-red-500' 
              : msg.type === 'success' ? 'bg-green-50 text-green-700 border-green-200 border-l-4 border-l-green-500'
              : 'bg-blue-50 text-blue-600 border-blue-200 border-l-4 border-l-blue-500'
            }`}>
              {msg.text}
            </div>
          )}

          {/* Dynamic Title */}
          <h2 className="text-2xl font-devotional text-gray-800 mb-6 text-center">
            {getViewTitle()}
          </h2>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Username - Only for Register */}
            {view === 'register' && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Username"
                  value={form.username}
                  onChange={(e) => updateForm('username', e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-saffron-400 focus:border-saffron-400 outline-none transition-colors"
                />
              </div>
            )}

            {/* Email - For Login, Register, Forgot */}
            {view !== 'reset' && (
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-saffron-400 focus:border-saffron-400 outline-none transition-colors"
                  required
                />
              </div>
            )}

            {/* Password - For Login, Register, Reset */}
            {(view === 'login' || view === 'register' || view === 'reset') && (
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => updateForm('password', e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-saffron-400 focus:border-saffron-400 outline-none transition-colors"
                  required
                />
              </div>
            )}

            {/* Token - Only for Reset */}
            {view === 'reset' && (
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Paste Reset Token Here"
                  value={form.token}
                  onChange={(e) => updateForm('token', e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700 focus:ring-2 focus:ring-saffron-400 focus:border-saffron-400 outline-none transition-colors"
                  required
                />
                <p className="text-xs text-gray-400 mt-1 pl-1">
                  Check Eclipse Console for the Token
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-transform duration-150 flex items-center justify-center gap-2"
            >
              <Flower2 className="w-5 h-5" />
              {view === 'login' && 'Sign In'}
              {view === 'register' && 'Create Account'}
              {view === 'forgot' && 'Send Reset Link'}
              {view === 'reset' && 'Reset Password'}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 flex flex-col items-center gap-3 text-sm">
            
            {(view === 'login' || view === 'forgot') && (
              <button
                type="button"
                onClick={() => { setView(view === 'login' ? 'forgot' : 'login'); setMsg({text:'', type:''}); }}
                className="text-orange-600 hover:underline font-semibold"
              >
                {view === 'login' ? 'Forgot password?' : 'Back to Sign In'}
              </button>
            )}

            {(view === 'login' || view === 'register') && (
              <p className="text-gray-500">
                {view === 'login' ? "Don't have an account?" : "Already have an account?"}
                <button 
                  type="button" 
                  onClick={() => { setView(view === 'login' ? 'register' : 'login'); setMsg({text:'', type:''}); }}
                  className="text-green-600 font-bold hover:underline ml-1"
                >
                  {view === 'login' ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            )}

            {view === 'reset' && (
              <button 
                type="button"
                onClick={() => { setView('login'); setMsg({text:'', type:''}); }}
                className="text-gray-400 hover:underline"
              >
                Back to Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}