import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  FolderGit2,
  Sparkles,
  ArrowRight,
  PlusCircle,
  FileCheck,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getPendingCertificates } from '../../api/achievements';
import { getMyOpportunities } from '../../api/opportunities';
import type { Certificate, Opportunity } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';

export function FacultyDashboard() {
  usePageMeta(
    'Faculty Workspace & Coordinator Center | Campus360',
    'Faculty portal to review pending student certifications, post campus opportunities, and mentor project teams.'
  );

  const { user } = useAuth();
  const [pendingCerts, setPendingCerts] = useState<Certificate[]>([]);
  const [myOpps, setMyOpps] = useState<Opportunity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getPendingCertificates().catch(() => []),
      getMyOpportunities().catch(() => []),
    ])
      .then(([certs, opps]) => {
        setPendingCerts(certs);
        setMyOpps(opps);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Faculty Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white p-8 sm:p-10 shadow-xl border border-emerald-800">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-4 border border-emerald-500/30">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
            <span>Department Operations & Mentorship</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Welcome, {user?.full_name || 'Professor'}!
          </h1>
          <p className="mt-3 text-emerald-200 text-sm leading-relaxed">
            Review student achievement evidence in batches, publish approved campus and national hackathon opportunities, and guide student project milestones.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/faculty/create-opportunity"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm shadow-md transition-all"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Post Opportunity</span>
            </Link>
            <Link
              to="/faculty/verify-certificates"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-sm border border-white/15 transition-all"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Batch Verification Queue</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-500">Pending Certifications</span>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <FileCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900">{pendingCerts.length}</span>
            <span className="text-xs text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-full">Needs Review</span>
          </div>
          <p className="mt-2 text-xs text-gray-500">Student submissions waiting for approval</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-500">My Opportunities</span>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900">{myOpps.length}</span>
            <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">Published</span>
          </div>
          <p className="mt-2 text-xs text-gray-500">Hackathons & internships posted by you</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-500">Department Health</span>
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-700">94%</span>
            <span className="text-xs text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>
          </div>
          <p className="mt-2 text-xs text-gray-500">Student skill passport completion rate</p>
        </div>
      </div>

      {/* Verification Queue Preview */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Certificate Verification Queue</h2>
            <p className="text-xs text-gray-500">Pre-screened by student coordinators, ready for faculty sign-off</p>
          </div>
          <Link
            to="/faculty/verify-certificates"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
          >
            <span>Open Batch Manager</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {pendingCerts.length === 0 ? (
          <p className="text-xs text-gray-400 py-6 text-center">No certificates currently awaiting verification.</p>
        ) : (
          <div className="space-y-3">
            {pendingCerts.slice(0, 3).map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-gray-900 text-sm">{c.title}</p>
                  <p className="text-gray-500">{c.issuer} • Student ID: {c.student_name || c.student_id}</p>
                </div>
                <Link
                  to="/faculty/verify-certificates"
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                >
                  Review
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

