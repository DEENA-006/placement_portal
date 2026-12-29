import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, Mail, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { GoogleAuthButton } from '../../components/auth/GoogleAuthButton';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

import { BackButton } from '../../components/ui/BackButton';

export function LoginPage() {
  usePageMeta('Sign In | Campus360', 'Sign in to access your Campus360 student, faculty, or administrator dashboard.');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') navigate('/admin', { replace: true });
      else if (user.role === 'faculty') navigate('/faculty', { replace: true });
      else navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const loggedUser = await login(email, password);
      toast.success('Welcome back to Campus360!');
      if (loggedUser?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (loggedUser?.role === 'faculty') {
        navigate('/faculty', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Invalid email or password';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const setDemoCredentials = (role: 'student' | 'faculty' | 'admin') => {
    if (role === 'admin') {
      setEmail('admin@campus360.in');
      setPassword('Campus360!');
    } else if (role === 'faculty') {
      setEmail('faculty1@campus360.in');
      setPassword('Faculty123!');
    } else {
      setEmail('student1@campus360.in');
      setPassword('Student123!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Responsive Top Back to Home Button */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
        <BackButton fallback="/" label="Home" variant="outline" className="bg-emerald-950/70 text-emerald-100 border-emerald-700/70 hover:bg-emerald-900 hover:text-white" />
      </div>

      {/* Decorative ambient elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Link to="/" className="flex items-center justify-center gap-3 group">
          <div className="p-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-900/50 group-hover:scale-105 transition-transform">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-white tracking-tight">Campus360</span>
            <span className="block text-xs font-medium text-emerald-300">Verified Student Success Platform</span>
          </div>
        </Link>
        <h2 className="mt-6 text-center text-2xl font-bold tracking-tight text-white">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-emerald-200">
          Or{' '}
          <Link to="/register" className="font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4">
            register as a new student or faculty
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-white py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-emerald-100">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-gray-700">Email address</label>
              <div className="mt-1 relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student1@campus360.in"
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-gray-700">Password</label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); toast('Password reset link sent to college admin.'); }} className="text-xs font-medium text-emerald-600 hover:text-emerald-500">
                  Forgot password?
                </a>
              </div>
              <div className="mt-1 relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-700 transition-all duration-200 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Sign In with Password</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-gray-400 font-semibold tracking-wider">
                Or continue with
              </span>
            </div>
          </div>

          {/* Live Responsive Google Sign-in */}
          <GoogleAuthButton
            mode="signin"
            onSuccess={(user) => {
              if (user.role === 'admin') navigate('/admin', { replace: true });
              else if (user.role === 'faculty') navigate('/faculty', { replace: true });
              else navigate('/dashboard', { replace: true });
            }}
          />

          {/* Quick Demo Logins */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" /> One-Click Demo Logins
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDemoCredentials('student')}
                className="px-2.5 py-2 text-xs font-medium rounded-lg border border-emerald-200 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Student
              </button>
              <button
                type="button"
                onClick={() => setDemoCredentials('faculty')}
                className="px-2.5 py-2 text-xs font-medium rounded-lg border border-teal-200 text-teal-800 bg-teal-50 hover:bg-teal-100 transition-colors flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> Faculty
              </button>
              <button
                type="button"
                onClick={() => setDemoCredentials('admin')}
                className="px-2.5 py-2 text-xs font-medium rounded-lg border border-amber-200 text-amber-800 bg-amber-50 hover:bg-amber-100 transition-colors flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-600" /> Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
