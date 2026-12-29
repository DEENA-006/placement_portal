import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Briefcase, Trash2, Calendar, ExternalLink } from 'lucide-react';
import { getMyOpportunities, deleteOpportunity } from '../../api/opportunities';
import { BackButton } from '../../components/ui/BackButton';
import type { Opportunity } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function ManageOpportunities() {
  usePageMeta(
    'Manage Opportunities | Faculty | Campus360',
    'Review, edit, and manage faculty-posted campus opportunities and student applications.'
  );

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await getMyOpportunities();
      setOpportunities(data);
    } catch {
      toast.error('Failed to load opportunities');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this opportunity?')) return;
    try {
      await deleteOpportunity(id);
      toast.success('Opportunity deleted');
      loadData();
    } catch {
      toast.error('Failed to delete opportunity');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Published</span>;
      case 'rejected':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800">Rejected</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Pending Review</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton fallback="/faculty" label="Back to Dashboard" className="mb-3" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Manage Department Opportunities
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View, edit, and track status of opportunities created by you or your department club.
          </p>
        </div>
        <Link
          to="/faculty/create-opportunity"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Post Opportunity</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : opportunities.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <Briefcase className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No opportunities published yet</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            Use the Smart Opportunity Publisher to post campus hackathons, internships, and workshops.
          </p>
          <Link
            to="/faculty/create-opportunity"
            className="mt-4 inline-block px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
          >
            Create Opportunity
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {opportunities.map((opp) => (
            <div
              key={opp.id}
              className="bg-white p-6 rounded-2xl border border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-gray-100 text-gray-700">
                    {opp.category}
                  </span>
                  {getStatusBadge(opp.status)}
                </div>
                <h3 className="text-base font-bold text-gray-900">{opp.title}</h3>
                <p className="text-xs text-emerald-800 font-semibold">{opp.organization}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400 pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                    Deadline: {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'Rolling'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-gray-100">
                <Link
                  to={`/opportunities/${opp.id}`}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                >
                  View Details
                </Link>
                <button
                  onClick={() => handleDelete(opp.id)}
                  className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

