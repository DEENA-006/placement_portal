import { Link, useNavigate } from 'react-router-dom';
import { Compass, Home, Briefcase, GraduationCap, ArrowLeft, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { PageMeta } from '../../components/common/PageMeta';

export function NotFoundPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const homePath = user
    ? user.role === 'admin'
      ? '/admin'
      : user.role === 'faculty'
      ? '/faculty'
      : '/dashboard'
    : '/';

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-emerald-50/20 to-gray-50 flex flex-col justify-between text-gray-900">
      <PageMeta
        title="404 - Page Not Found"
        description="The requested page or campus resource could not be found on Campus360."
      />

      {/* Top Navbar Minimal */}
      <header className="border-b border-gray-200/80 bg-white/80 backdrop-blur-md px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-600 rounded-xl text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold text-gray-900">Campus360</span>
              <span className="block text-[10px] font-semibold text-emerald-700 uppercase tracking-wider">
                Student Success
              </span>
            </div>
          </Link>

          <Link
            to={homePath}
            className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-1.5 rounded-xl border border-emerald-200/70 transition-all"
          >
            Go to {user ? 'Portal' : 'Home'}
          </Link>
        </div>
      </header>

      {/* Main 404 Hero */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-xl w-full text-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-bold border border-emerald-200">
            <Compass className="h-4 w-4 text-emerald-600 animate-spin" style={{ animationDuration: '8s' }} />
            <span>Navigation Waypoint Lost</span>
          </div>

          {/* 404 Number */}
          <div className="relative">
            <span className="text-8xl sm:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 tracking-tight select-none">
              404
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Oops! Page Not Found
            </h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto leading-relaxed">
              The page or campus resource you are looking for has been moved, renamed, or is temporarily unavailable.
            </p>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-sm shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Go Back</span>
            </button>

            <Link
              to={homePath}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md shadow-emerald-700/20 transition-all active:scale-95"
            >
              <Home className="h-4 w-4" />
              <span>Return to {user ? 'Dashboard' : 'Homepage'}</span>
            </Link>
          </div>

          {/* Quick Links Card */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-left bg-white/70 backdrop-blur-xs p-5 rounded-2xl border">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 text-center sm:text-left">
              Popular Campus Navigation Links:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <Link
                to="/opportunities"
                className="flex items-center gap-2.5 p-2 rounded-xl text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                <Briefcase className="h-4 w-4 text-emerald-600" />
                <span className="font-medium">Browse Opportunities</span>
              </Link>
              <Link
                to="/placements"
                className="flex items-center gap-2.5 p-2 rounded-xl text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                <GraduationCap className="h-4 w-4 text-emerald-600" />
                <span className="font-medium">Placement Prep Hub</span>
              </Link>
              <Link
                to="/projects"
                className="flex items-center gap-2.5 p-2 rounded-xl text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                <Search className="h-4 w-4 text-emerald-600" />
                <span className="font-medium">Student Projects & Teams</span>
              </Link>
              <Link
                to="/resume"
                className="flex items-center gap-2.5 p-2 rounded-xl text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                <Compass className="h-4 w-4 text-emerald-600" />
                <span className="font-medium">ATS Resume Creator</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-gray-200 bg-white/50 text-center text-xs text-gray-500">
        <p>&copy; {new Date().getFullYear()} Campus360 • Velammal Engineering College. All rights reserved.</p>
      </footer>
    </div>
  );
}
