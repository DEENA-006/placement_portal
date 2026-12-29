import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ArrowLeft, Calendar, ExternalLink, Trash2 } from 'lucide-react';
import { getMyBookmarks, toggleBookmark } from '../../api/opportunities';
import { BackButton } from '../../components/ui/BackButton';
import type { Opportunity } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function BookmarksPage() {
  usePageMeta(
    'Saved Opportunities & Bookmarks | Campus360',
    'View and manage your bookmarked campus opportunities, hackathons, and internships.'
  );

  const [bookmarks, setBookmarks] = useState<Opportunity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadBookmarks = async () => {
    setIsLoading(true);
    try {
      const data = await getMyBookmarks();
      // data might be array of Opportunity or Bookmark objects
      setBookmarks(data as any);
    } catch {
      toast.error('Failed to load bookmarks');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBookmarks();
  }, []);

  const handleRemove = async (id: string) => {
    try {
      await toggleBookmark(id);
      setBookmarks((prev) => prev.filter((item: any) => item.id !== id && item.opportunity?.id !== id));
      toast.success('Removed from bookmarks');
    } catch {
      toast.error('Failed to remove bookmark');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <BackButton fallback="/opportunities" label="Back to Opportunities" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Saved Bookmarks
          </h1>
          <p className="text-sm text-gray-500">
            Keep track of deadlines for your shortlisted hackathons and internships.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full w-14 h-14 mx-auto flex items-center justify-center mb-4">
            <Bookmark className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">No saved opportunities yet</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            Click the bookmark icon on any opportunity to save it here for quick access.
          </p>
          <Link
            to="/opportunities"
            className="mt-5 inline-block px-5 py-2.5 rounded-xl font-bold text-sm bg-emerald-600 text-white hover:bg-emerald-700 transition-all shadow-sm"
          >
            Browse Opportunities
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((item: any) => {
            const opp = item.title ? item : item.opportunity;
            if (!opp) return null;
            return (
              <div
                key={opp.id}
                className="bg-white p-6 rounded-2xl border border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-emerald-100 text-emerald-800">
                      {opp.category}
                    </span>
                    <span className="text-xs font-semibold text-gray-400">•</span>
                    <span className="text-xs font-semibold text-emerald-800">{opp.organization}</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 hover:text-emerald-700">
                    <Link to={`/opportunities/${opp.id}`}>{opp.title}</Link>
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-gray-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                      Deadline: {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'Rolling'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                  <button
                    onClick={() => handleRemove(opp.id)}
                    className="p-2.5 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Remove Bookmark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <Link
                    to={`/opportunities/${opp.id}`}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-all"
                  >
                    View & Apply
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
