import { AlertTriangle, ArrowRight, CheckCircle2, X, User } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  missingFields: string[];
  onDismiss: () => void;
}

export function IncompleteProfileModal({ missingFields, onDismiss }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-orange-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-white/20">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Profile Incomplete</h2>
              <p className="text-orange-100 text-xs font-medium mt-0.5">
                Your resume needs more information to look professional
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            The following details are <strong className="text-orange-700">missing from your profile</strong>. 
            Complete them to generate a strong ATS-ready resume.
          </p>

          {/* Missing fields checklist */}
          <div className="bg-orange-50 rounded-2xl border border-orange-100 p-4 space-y-2.5">
            {missingFields.map((field) => (
              <div key={field} className="flex items-center gap-2.5">
                <div className="h-5 w-5 rounded-full border-2 border-orange-300 bg-white flex items-center justify-center shrink-0">
                  <div className="h-2 w-2 rounded-full bg-orange-400" />
                </div>
                <span className="text-sm font-semibold text-orange-900">{field}</span>
              </div>
            ))}
          </div>

          {/* Profile completion tip */}
          <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
            <p className="text-xs text-emerald-800 font-medium">
              A complete profile increases your chances of getting noticed by recruiters by <strong>3×</strong>.
            </p>
          </div>

          {/* Profile preview hint */}
          <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
            <User className="h-3.5 w-3.5 text-slate-500" />
            <span>Go to <strong className="text-slate-900">My Profile → Edit Profile</strong> to fill in missing details</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
          <Link
            to="/profile#edit-profile"
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm transition-colors shadow-sm cursor-pointer"
          >
            Complete My Profile
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={onDismiss}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl border-2 border-slate-300 hover:border-slate-400 text-slate-700 hover:text-slate-900 font-bold text-sm transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}

export default IncompleteProfileModal;
