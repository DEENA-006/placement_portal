import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Building2,
  ExternalLink,
  Bookmark,
  CheckCircle2,
  Share2,
  Clock,
  Sparkles,
  Award,
  DollarSign,
  ShieldCheck,
  ChevronRight,
  Briefcase,
  Zap,
  Trophy,
} from 'lucide-react';
import { getOpportunity, applyToOpportunity, toggleBookmark } from '../../api/opportunities';
import { BackButton } from '../../components/ui/BackButton';
import { useAuth } from '../../hooks/useAuth';
import { usePageMeta } from '../../components/common/PageMeta';
import { RichDescription, stripHtml } from '../../components/common/RichDescription';
import type { Opportunity } from '../../types';
import toast from 'react-hot-toast';

function getCompanyAvatar(name: string) {
  const clean = name.replace(/[^a-zA-Z0-9\s]/g, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase() || 'CP';
}

function getCategoryConfig(category?: string) {
  const cat = (category || '').toLowerCase();
  switch (cat) {
    case 'internship':
      return {
        badgeBg: 'bg-blue-600 text-white',
        borderAccent: 'border-blue-500',
        bannerGradient: 'from-blue-950 via-slate-900 to-indigo-950',
        icon: Briefcase,
      };
    case 'hackathon':
      return {
        badgeBg: 'bg-purple-600 text-white',
        borderAccent: 'border-purple-500',
        bannerGradient: 'from-purple-950 via-slate-900 to-indigo-950',
        icon: Zap,
      };
    case 'workshop':
      return {
        badgeBg: 'bg-emerald-700 text-white',
        borderAccent: 'border-emerald-600',
        bannerGradient: 'from-emerald-950 via-slate-900 to-teal-950',
        icon: Award,
      };
    case 'scholarship':
      return {
        badgeBg: 'bg-amber-600 text-white',
        borderAccent: 'border-amber-500',
        bannerGradient: 'from-amber-950 via-slate-900 to-orange-950',
        icon: Trophy,
      };
    case 'competition':
      return {
        badgeBg: 'bg-rose-600 text-white',
        borderAccent: 'border-rose-500',
        bannerGradient: 'from-rose-950 via-slate-900 to-pink-950',
        icon: Sparkles,
      };
    default:
      return {
        badgeBg: 'bg-emerald-700 text-white',
        borderAccent: 'border-emerald-600',
        bannerGradient: 'from-emerald-950 via-slate-900 to-teal-950',
        icon: Sparkles,
      };
  }
}

export function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [opp, setOpp] = useState<Opportunity | null>(null);

  usePageMeta(
    opp?.title ? `${opp.title} | Campus360 Opportunities` : 'Opportunity Details | Campus360',
    opp?.description ? stripHtml(opp.description).slice(0, 160) : 'Verified college opportunity details on Campus360.'
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [applicationNotes, setApplicationNotes] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    if (id) {
      getOpportunity(id)
        .then(setOpp)
        .catch(() => {
          toast.error('Opportunity not found');
          navigate('/opportunities');
        })
        .finally(() => setIsLoading(false));
    }
  }, [id, navigate]);

  const handleApply = async () => {
    if (!id) return;
    setIsApplying(true);
    try {
      await applyToOpportunity(id, applicationNotes);
      toast.success('Application recorded successfully! Best of luck!');
      setOpp((prev) => (prev ? { ...prev, has_applied: true } : null));
      setShowApplyModal(false);
      if (opp?.application_url) {
        window.open(opp.application_url, '_blank');
      }
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Application submission failed';
      toast.error(msg);
    } finally {
      setIsApplying(false);
    }
  };

  const handleBookmark = async () => {
    if (!id) return;
    try {
      const res = await toggleBookmark(id);
      setOpp((prev) => (prev ? { ...prev, is_bookmarked: res.bookmarked } : null));
      toast.success(res.bookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks');
    } catch {
      toast.error('Failed to update bookmark');
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-600 border-t-transparent" />
        <p className="mt-3 text-xs text-slate-600 font-semibold">Loading opportunity details...</p>
      </div>
    );
  }

  if (!opp) return null;

  const categoryCfg = getCategoryConfig(opp.category);
  const avatarInitials = getCompanyAvatar(opp.organization || opp.title || 'OP');

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Navigation & Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <BackButton fallback="/opportunities" label="Back to Opportunities" />
        <div className="flex items-center gap-2">
          <button
            onClick={handleBookmark}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer shadow-xs ${
              opp.is_bookmarked
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900'
            }`}
            title={opp.is_bookmarked ? 'Remove bookmark' : 'Bookmark opportunity'}
            aria-label="Bookmark opportunity"
          >
            <Bookmark className={`h-4 w-4 ${opp.is_bookmarked ? 'fill-emerald-600 text-emerald-600' : ''}`} />
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Opportunity link copied to clipboard!');
            }}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer shadow-xs"
            title="Share opportunity"
            aria-label="Share opportunity"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Detail Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Banner Top */}
        <div className={`bg-gradient-to-br ${categoryCfg.bannerGradient} text-white p-6 sm:p-10 relative overflow-hidden`}>
          <div className="relative z-10 space-y-4">
            {/* Top badges */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-xs ${categoryCfg.badgeBg}`}>
                <categoryCfg.icon className="h-3.5 w-3.5" />
                <span>{opp.category}</span>
              </span>

              {opp.days_left !== undefined && opp.days_left !== null && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                    opp.days_left <= 3
                      ? 'bg-rose-500/30 text-rose-100 border-rose-400/50'
                      : opp.days_left <= 7
                      ? 'bg-amber-500/30 text-amber-100 border-amber-400/50'
                      : 'bg-emerald-500/30 text-emerald-100 border-emerald-400/50'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>{opp.days_left <= 1 ? 'Last Day to Apply!' : `${opp.days_left} Days Remaining`}</span>
                </span>
              )}
            </div>

            {/* Title & Organization Header with Avatar Monogram */}
            <div className="flex items-start gap-4 pt-2">
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-white/10 border-2 border-white/20 backdrop-blur-md flex items-center justify-center text-white font-black text-xl sm:text-2xl shadow-md shrink-0">
                {avatarInitials}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight text-white">
                  {opp.title}
                </h1>
                <div className="mt-2 flex items-center gap-2 text-emerald-200 text-sm font-semibold flex-wrap">
                  <span className="flex items-center gap-1 text-white font-bold">
                    <Building2 className="h-4 w-4 text-emerald-300" />
                    {opp.organization}
                  </span>
                  <span className="text-white/40">•</span>
                  <span className="flex items-center gap-1 text-emerald-100">
                    <MapPin className="h-4 w-4 text-emerald-300" />
                    {opp.location || 'Campus / Multiple Locations'}
                    {opp.is_remote && ' (Remote)'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative background glow */}
          <div className="absolute right-0 bottom-0 top-0 w-80 bg-gradient-to-l from-white/10 to-transparent pointer-events-none" />
        </div>

        {/* Quick Highlights Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 bg-slate-50/80 border-b border-slate-200">
          <div className="p-4 sm:p-5">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Category</span>
            <span className="text-sm font-extrabold text-slate-900 capitalize mt-1 block">{opp.category}</span>
          </div>
          <div className="p-4 sm:p-5">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Application Deadline</span>
            <span className="text-sm font-extrabold text-slate-900 mt-1 block">
              {opp.deadline
                ? new Date(opp.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Rolling Basis'}
            </span>
          </div>
          <div className="p-4 sm:p-5">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Work Mode</span>
            <span className="text-sm font-extrabold text-slate-900 mt-1 block">
              {opp.is_remote ? 'Online / Remote' : 'On-Site / In-Person'}
            </span>
          </div>
          <div className="p-4 sm:p-5">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Verification</span>
            <span className="text-sm font-extrabold text-emerald-800 mt-1 flex items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Verified Host
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-10 space-y-8">
          {/* Detailed Description with Safe Rich Text Parser */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span>About the Opportunity</span>
            </h2>
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs">
              <RichDescription
                content={opp.description}
                fallback="No detailed description has been provided for this opportunity yet."
              />
            </div>
          </div>

          {/* Eligibility Requirements */}
          {opp.eligibility && (
            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                <span>Eligibility & Criteria</span>
              </h2>
              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-sm text-slate-800 leading-relaxed flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="font-medium text-slate-800">{opp.eligibility}</div>
              </div>
            </div>
          )}

          {/* Required Skills Tags */}
          {opp.skills && opp.skills.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                <span>Required Skills & Tech Stack</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {opp.skills.map((sk) => (
                  <span
                    key={sk.id}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs"
                  >
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Application Action Bar */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-700 font-medium">
              Verified campus aggregator listing • Direct link to official host
            </div>

            {opp.has_applied ? (
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-50 text-emerald-900 border border-emerald-300 font-extrabold text-sm">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  <span>Application Tracked</span>
                </div>
                <Link
                  to="/applications"
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-sm transition-all shadow-xs"
                >
                  <span>My Applications</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
                {opp.application_url && (
                  <a
                    href={opp.application_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-md transition-all duration-200"
                  >
                    <span>Visit Host Portal</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                {opp.application_url && (
                  <a
                    href={opp.application_url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white font-bold text-sm shadow-md transition-all duration-200 cursor-pointer"
                    title="Directly opens official host portal"
                  >
                    <span>Apply on Host Portal</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setShowApplyModal(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 border border-slate-300 font-bold text-sm transition-all cursor-pointer"
                >
                  <span>Track in Campus360</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Application Tracking Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-xl font-black text-slate-900">Track Opportunity Application</h3>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              Recording your application in Campus360 lets the department placement team track your participation
              and verify career milestones.
            </p>

            {user?.email && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                <span className="text-slate-700 font-bold">Applying with Student ID:</span>
                <span className="font-bold text-slate-900 font-mono">{user.email}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Personal Application Notes (Optional)
              </label>
              <textarea
                value={applicationNotes}
                onChange={(e) => setApplicationNotes(e.target.value)}
                placeholder="e.g. Applied via official portal; resume version 2 attached; contacted alumni lead."
                rows={3}
                className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isApplying}
                onClick={handleApply}
                className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-800 text-white hover:bg-emerald-900 active:bg-emerald-950 disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
              >
                {isApplying ? 'Recording...' : 'Confirm & Open Portal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
