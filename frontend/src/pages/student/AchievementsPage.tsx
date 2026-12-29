import { useState, useEffect } from 'react';
import { Trophy, Plus, CheckCircle2, ExternalLink } from 'lucide-react';
import { getMyAchievements, createAchievement } from '../../api/achievements';
import { BackButton } from '../../components/ui/BackButton';
import type { Achievement } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function AchievementsPage() {
  usePageMeta(
    'Student Achievements & Hackathon Honors | Campus360',
    'Record and display academic honors, hackathon awards, and extracurricular milestones.'
  );

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('hackathon');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadAchievements = async () => {
    setIsLoading(true);
    try {
      const data = await getMyAchievements();
      setAchievements(data);
    } catch {
      toast.error('Failed to load achievements');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAchievements();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error('Title is required');
      return;
    }
    setIsSubmitting(true);
    try {
      await createAchievement({
        title,
        description,
        category,
        evidence_url: evidenceUrl,
      });
      toast.success('Achievement recorded!');
      setShowModal(false);
      setTitle('');
      setDescription('');
      setEvidenceUrl('');
      loadAchievements();
    } catch {
      toast.error('Failed to record achievement');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton fallback="/dashboard" label="Back to Dashboard" className="mb-3" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Extracurricular & Academic Achievements
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Showcase your hackathon wins, technical paper presentations, and competition honors.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Achievement</span>
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : achievements.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <Trophy className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No achievements recorded yet</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            Add hackathon podium finishes, technical club positions, or competitive programming awards.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className="bg-white p-6 rounded-2xl border border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-amber-100 text-amber-800">
                    {ach.category}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Verified
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-900">{ach.title}</h3>
                {ach.description && (
                  <p className="text-xs text-gray-600 leading-relaxed">{ach.description}</p>
                )}
              </div>

              {ach.evidence_url && (
                <a
                  href={ach.evidence_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gray-50 hover:bg-emerald-50 text-emerald-700 transition-all flex items-center gap-1.5 self-start sm:self-center"
                >
                  <span>Evidence / Post</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-gray-100 space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Add Achievement</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Achievement Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 1st Prize in National Web3 Hackathon 2026"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="hackathon">Hackathon</option>
                  <option value="competition">Competition / Coding Contest</option>
                  <option value="workshop">Workshop / Bootcamp</option>
                  <option value="paper">Research Paper / Publication</option>
                  <option value="leadership">Club Leadership / Coordinator</option>
                  <option value="other">Other Honor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly describe your role, solution, or ranking."
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Evidence / Proof URL</label>
                <input
                  type="url"
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  placeholder="https://linkedin.com/posts/... or devfolio link"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-500 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : 'Save Achievement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

