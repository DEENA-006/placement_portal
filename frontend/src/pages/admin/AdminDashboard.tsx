import { useState, useEffect } from 'react';
import {
  Users,
  Briefcase,
  FileCheck,
  FolderGit2,
  TrendingUp,
  Award,
  Sparkles,
  BarChart2,
  PieChart as PieIcon,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { getAdminDashboardStats } from '../../api/analytics';
import type { DashboardStats } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function AdminDashboard() {
  usePageMeta(
    'Campus Administrator Dashboard | Campus360',
    'College-wide student activity analytics, departmental engagement, placement metrics, and audit summary.'
  );

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAdminDashboardStats()
      .then(setStats)
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  // Format chart data
  const oppCategoryData = stats?.opportunities_by_category
    ? Object.entries(stats.opportunities_by_category).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        count: value,
      }))
    : [];

  const appStatusData = stats?.applications_by_status
    ? Object.entries(stats.applications_by_status).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }))
    : [];

  const topSkillsData = stats?.top_skills || [];

  const EMERALD_COLORS = ['#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0'];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white p-8 sm:p-10 shadow-xl border border-emerald-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-3 border border-emerald-500/30">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              <span>Institutional Analytics Engine</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Department Operations & Success Dashboard
            </h1>
            <p className="mt-2 text-emerald-200 text-sm max-w-2xl">
              Consolidated operational metrics tracking student participation, technical skill adoption, faculty verifications, and hackathon outcomes.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/15 text-center">
            <span className="block text-2xl font-black text-white">{stats?.active_students || 0}</span>
            <span className="text-xs text-emerald-200 font-medium">Active Students (8-Week Pilot)</span>
          </div>
        </div>
      </div>

      {/* 6 Key Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <span className="text-xs text-gray-500 font-semibold block">Total Students</span>
          <span className="text-2xl font-black text-gray-900 mt-2 block">{stats?.total_students || 0}</span>
          <span className="text-[11px] text-emerald-700 font-medium">Registered</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <span className="text-xs text-gray-500 font-semibold block">Faculty Mentors</span>
          <span className="text-2xl font-black text-gray-900 mt-2 block">{stats?.total_faculty || 0}</span>
          <span className="text-[11px] text-emerald-700 font-medium">Active Mentors</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <span className="text-xs text-gray-500 font-semibold block">Opportunities</span>
          <span className="text-2xl font-black text-gray-900 mt-2 block">{stats?.total_opportunities || 0}</span>
          <span className="text-[11px] text-emerald-700 font-medium">Verified Feeds</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <span className="text-xs text-gray-500 font-semibold block">Applications</span>
          <span className="text-2xl font-black text-gray-900 mt-2 block">{stats?.total_applications || 0}</span>
          <span className="text-[11px] text-emerald-700 font-medium">Tracked Submissions</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <span className="text-xs text-gray-500 font-semibold block">Project Teams</span>
          <span className="text-2xl font-black text-gray-900 mt-2 block">{stats?.total_projects || 0}</span>
          <span className="text-[11px] text-emerald-700 font-medium">Collaborations</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <span className="text-xs text-gray-500 font-semibold block">Verified Certs</span>
          <span className="text-2xl font-black text-gray-900 mt-2 block">{stats?.total_certificates || 0}</span>
          <span className="text-[11px] text-emerald-700 font-medium">Passports Approved</span>
        </div>
      </div>

      {/* Operational Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Technical Skills in Department */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <BarChart2 className="h-4 w-4 text-emerald-600" />
                <span>Most Frequently Reported Student Skills</span>
              </h3>
              <p className="text-xs text-gray-400">Derived from verified Skill Passports</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSkillsData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-25} textAnchor="end" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', borderColor: '#e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} name="Students" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Opportunities by Category */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <PieIcon className="h-4 w-4 text-emerald-600" />
                <span>Opportunities by Category</span>
              </h3>
              <p className="text-xs text-gray-400">Distribution across internships, hackathons & workshops</p>
            </div>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {oppCategoryData.length === 0 ? (
              <p className="text-xs text-gray-400">No category data available</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={oppCategoryData} layout="vertical" margin={{ top: 10, right: 20, left: 30, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', borderColor: '#e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" fill="#10b981" radius={[0, 6, 6, 0]} name="Opportunities" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

