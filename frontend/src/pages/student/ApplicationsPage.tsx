import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  Trophy,
  ExternalLink,
  Star,
  Filter,
  X,
  Link as LinkIcon,
  FileText,
} from 'lucide-react';
import { getMyApplications, markOpportunityComplete } from '../../api/opportunities';
import { BackButton } from '../../components/ui/BackButton';
import type { Application } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

type FilterTab = 'all' | 'applied' | 'shortlisted' | 'selected' | 'completed' | 'rejected';

interface CompleteModalState {
  open: boolean;
  appId: string | null;
  oppId: string | null;
  oppTitle: string;
}

export function ApplicationsPage() {
  usePageMeta(
    'My Applications & Completions | Campus360',
    'Track your internship applications, interview statuses, and mark completed hackathons and workshops.'
  );

  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [completeModal, setCompleteModal] = useState<CompleteModalState>({
    open: false,
    appId: null,
    oppId: null,
    oppTitle: '',
  });
  const [proofUrl, setProofUrl] = useState('');
  const [completionNotes, setCompletionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    getMyApplications()
      .then(setApplications)
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setIsLoading(false));
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Trophy className="h-3.5 w-3.5 text-emerald-600" /> Completed
          </span>
        );
      case 'selected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200">
            <Star className="h-3.5 w-3.5 text-teal-600" /> Selected
          </span>
        );
      case 'shortlisted':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200">
            <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" /> Shortlisted
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            <XCircle className="h-3.5 w-3.5 text-red-500" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">
            <Clock className="h-3.5 w-3.5 text-gray-500" /> Applied
          </span>
        );
    }
  };

  // Filter tabs config
  const counts: Record<string, number> = { all: applications.length };
  for (const a of applications) {
    counts[a.status] = (counts[a.status] || 0) + 1;
  }
  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'applied', label: 'Applied' },
    { key: 'shortlisted', label: 'Shortlisted' },
    { key: 'selected', label: 'Selected' },
    { key: 'completed', label: 'Completed' },
    { key: 'rejected', label: 'Rejected' },
  ];

  const filtered =
    activeTab === 'all' ? applications : applications.filter((a) => a.status === activeTab);

  const completedApps = applications.filter((a) => a.status === 'completed');

  const handleOpenCompleteModal = (app: Application) => {
    setProofUrl('');
    setCompletionNotes('');
    setCompleteModal({
      open: true,
      appId: app.id,
      oppId: app.opportunity?.id ?? null,
      oppTitle: app.opportunity?.title ?? 'this opportunity',
    });
  };

  const handleMarkComplete = async () => {
    if (!completeModal.oppId) return;
    setIsSubmitting(true);
    try {
      const updated = await markOpportunityComplete(completeModal.oppId, {
        completion_proof_url: proofUrl || undefined,
        completion_notes: completionNotes || undefined,
      });
      setApplications((prev) =>
        prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a))
      );
      toast.success('🏆 Marked as completed! Great achievement!');
      setCompleteModal({ open: false, appId: null, oppId: null, oppTitle: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to mark as completed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <BackButton fallback="/opportunities" label="Back to Opportunities" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            My Applications
          </h1>
          <p className="text-sm text-gray-500">
            Track and manage all your opportunity applications in one place.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-600 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2">
          <Filter className="h-4 w-4 text-emerald-600" />
          <span>{applications.length} total</span>
        </div>
      </div>

      {/* Achievements Summary (only if completed > 0) */}
      {completedApps.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-5 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-xl bg-white/20">
              <Trophy className="h-5 w-5 text-yellow-300" />
            </div>
            <div>
              <h3 className="font-black text-sm">Your Achievements</h3>
              <p className="text-emerald-200 text-xs">Opportunities you have successfully completed</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(
              completedApps.reduce<Record<string, number>>((acc, a) => {
                const cat = a.opportunity?.category ?? 'other';
                acc[cat] = (acc[cat] || 0) + 1;
                return acc;
              }, {})
            ).map(([cat, cnt]) => (
              <div key={cat} className="bg-white/15 rounded-2xl p-3 text-center">
                <div className="text-2xl font-black text-yellow-300">{cnt}</div>
                <div className="text-[11px] font-semibold text-emerald-100 capitalize mt-0.5">{cat}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      {!isLoading && applications.length > 0 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {tabs.map((tab) => {
            const count = tab.key === 'all' ? applications.length : (counts[tab.key] ?? 0);
            if (tab.key !== 'all' && count === 0) return null;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-emerald-300 hover:text-emerald-800'
                }`}
              >
                {tab.key === 'completed' && <Trophy className="h-3.5 w-3.5" />}
                {tab.label}
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    activeTab === tab.key ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full w-14 h-14 mx-auto flex items-center justify-center mb-4">
            <Briefcase className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">
            {activeTab === 'all' ? 'No applications recorded yet' : `No ${activeTab} applications`}
          </h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            {activeTab === 'all'
              ? 'Discover internships and hackathons in the Opportunity Hub and submit your application.'
              : 'No applications with this status at the moment.'}
          </p>
          {activeTab === 'all' && (
            <Link
              to="/opportunities"
              className="mt-5 inline-block px-5 py-2.5 rounded-xl font-bold text-sm bg-emerald-700 text-white hover:bg-emerald-800 transition-all shadow-sm"
            >
              Explore Opportunities
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const opp = app.opportunity;
            if (!opp) return null;
            const isCompleted = app.status === 'completed';
            const canComplete = ['applied', 'selected', 'shortlisted'].includes(app.status);

            return (
              <div
                key={app.id}
                className={`bg-white p-5 rounded-2xl border hover:shadow-md transition-all ${
                  isCompleted
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : 'border-gray-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    {/* Category + org */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-emerald-100 text-emerald-800">
                        {opp.category}
                      </span>
                      <span className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                        <Building2 className="h-3 w-3 text-emerald-600" /> {opp.organization}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-gray-900 hover:text-emerald-700">
                      <Link to={`/opportunities/${opp.id}`}>{opp.title}</Link>
                    </h3>

                    {/* Meta info */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                        Applied: {new Date(app.applied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      {isCompleted && app.completion_date && (
                        <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                          <Trophy className="h-3.5 w-3.5 text-emerald-600" />
                          Completed: {new Date(app.completion_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                    </div>

                    {/* Notes */}
                    {app.notes && (
                      <p className="text-xs italic text-gray-400 flex items-center gap-1">
                        <FileText className="h-3 w-3" /> "{app.notes}"
                      </p>
                    )}

                    {/* Completion details */}
                    {isCompleted && (
                      <div className="mt-2 space-y-1">
                        {app.completion_notes && (
                          <p className="text-xs text-emerald-800 bg-emerald-50 rounded-lg px-3 py-1.5 border border-emerald-100">
                            📝 {app.completion_notes}
                          </p>
                        )}
                        {app.completion_proof_url && (
                          <a
                            href={app.completion_proof_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-semibold hover:text-emerald-900 underline underline-offset-2"
                          >
                            <LinkIcon className="h-3 w-3" /> View Proof / Certificate
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right side — status + actions */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-gray-100 md:min-w-[160px]">
                    {getStatusBadge(app.status)}

                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      <Link
                        to={`/opportunities/${opp.id}`}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-gray-50 text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 border border-gray-200 hover:border-emerald-200 transition-all"
                      >
                        View
                      </Link>
                      {canComplete && (
                        <button
                          type="button"
                          onClick={() => handleOpenCompleteModal(app)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                        >
                          <Trophy className="h-3.5 w-3.5" />
                          Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mark Complete Modal */}
      {completeModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-emerald-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-6 py-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/20">
                  <Trophy className="h-5 w-5 text-yellow-300" />
                </div>
                <div>
                  <h3 className="font-black text-sm">Mark as Completed</h3>
                  <p className="text-emerald-200 text-xs mt-0.5 line-clamp-1">{completeModal.oppTitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCompleteModal({ open: false, appId: null, oppId: null, oppTitle: '' })}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4 text-emerald-200" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-700">
                Marking this as completed will add it to your <strong className="text-emerald-700">Achievements</strong> and show your progress to recruiters.
              </p>

              {/* Proof URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <LinkIcon className="h-3.5 w-3.5 text-emerald-600" />
                  Certificate / Proof URL <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="url"
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  placeholder="https://drive.google.com/your-certificate..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-emerald-600" />
                  Completion Notes <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <textarea
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="Briefly describe what you learned or achieved..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleMarkComplete}
                  disabled={isSubmitting}
                  className="flex-1 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm transition-colors shadow-sm disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <Trophy className="h-4 w-4 text-yellow-300" />
                  )}
                  {isSubmitting ? 'Saving...' : 'Confirm Completion'}
                </button>
                <button
                  type="button"
                  onClick={() => setCompleteModal({ open: false, appId: null, oppId: null, oppTitle: '' })}
                  className="px-5 py-3 rounded-2xl border-2 border-gray-200 text-gray-600 hover:border-gray-300 font-semibold text-sm transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
