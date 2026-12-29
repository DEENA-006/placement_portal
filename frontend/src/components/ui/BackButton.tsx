import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '../../hooks/useAuth';

interface BackButtonProps {
  fallback?: string;
  label?: string;
  className?: string;
  variant?: 'pill' | 'outline' | 'ghost';
  showOnDashboard?: boolean;
}

export function BackButton({
  fallback,
  label = 'Back',
  className,
  variant = 'pill',
}: BackButtonProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleBack = () => {
    // If browser has history to pop, go back
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else if (fallback) {
      navigate(fallback);
    } else {
      // Smart role-based fallback
      if (user?.role === 'admin') navigate('/admin');
      else if (user?.role === 'faculty') navigate('/faculty');
      else navigate('/dashboard');
    }
  };

  const variants = {
    pill: 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 active:bg-emerald-200 border border-emerald-200/80 shadow-xs',
    outline: 'bg-white text-gray-700 hover:bg-gray-50 active:bg-gray-100 border border-gray-300 shadow-xs',
    ghost: 'text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 active:bg-emerald-100',
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={clsx(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 select-none active:scale-95 group cursor-pointer',
        variants[variant],
        className
      )}
      title="Go back to previous page"
      aria-label="Go back to previous page"
    >
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 text-emerald-700" />
      <span className="font-semibold text-xs sm:text-sm">{label}</span>
    </button>
  );
}
