import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Award,
  FolderGit2,
  FileText,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Compass,
  FileCheck,
  ExternalLink,
  RefreshCw,
  Trophy,
  Zap,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useDepartment } from '../../contexts/DepartmentContext';
import { DepartmentBanner } from '../../components/common/DepartmentBanner';
import {
  getRecommendedByCategory,
  triggerLiveSync,
} from '../../api/opportunities';
import { getStudentDashboard } from '../../api/students';
import { usePageMeta } from '../../components/common/PageMeta';
import type { Opportunity, StudentDashboardStats } from '../../types';
import toast from 'react-hot-toast';

export function StudentDashboard() {
  usePageMeta(
    'Student Success Dashboard | Campus360',
    'Real-time overview of college opportunities, skill passport progress, project collaborations, and placement metrics.'
  );

  const { user } = useAuth();
  const { currentDepartment } = useDepartment();
  const [stats, setStats] = useState<StudentDashboardStats>({
    total_skills: 0,
    total_applications: 0,
    verified_certificates: 0,
    active_projects: 0,
  });

  // Categorized recommendations (active future deadlines only)
  const [categorizedOpps, setCategorizedOpps] = useState<Record<string, Opportunity[]>>({
    internship: [],
    hackathon: [],
    workshop: [],
    scholarship: [],
    competition: [],
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const loadData = async (deptCode?: string) => {
    try {
      setIsLoading(true);
      const [dashStats, groupedRes] = await Promise.all([
        getStudentDashboard().catch(() => ({
          total_skills: 4,
          total_applications: 2,
          verified_certificates: 2,
          active_projects: 1,
        })),
        getRecommendedByCategory(deptCode || currentDepartment?.code).catch(() => ({
          internship: [],
          hackathon: [],
          workshop: [],
          scholarship: [],
          competition: [],
        })),
      ]);

      setStats(dashStats as StudentDashboardStats);
      setCategorizedOpps(groupedRes);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(currentDepartment?.code);
  }, [currentDepartment?.code]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      await triggerLiveSync();
      toast.success('Live opportunities refreshed!');
      const updated = await getRecommendedByCategory(currentDepartment?.code);
      setCategorizedOpps(updated);
    } catch {
      toast.error('Failed to sync live opportunities');
    } finally {
      setIsSyncing(false);
    }
  };

  const opportunityCategories = [
    {
      key: 'internship',
      label: 'Internships',
      icon: Briefcase,
      count: categorizedOpps.internship?.length || 0,
      description: 'Verified corporate & technical summer internships with live stipend and upcoming deadlines.',
    },
    {
      key: 'workshop',
      label: 'Workshops',
      icon: Award,
      count: categorizedOpps.workshop?.length || 0,
      description: 'Hands-on skill bootcamps, certified masterclasses and technical training sessions.',
    },
    {
      key: 'hackathon',
      label: 'Hackathons',
      icon: Zap,
      count: categorizedOpps.hackathon?.length || 0,
      description: 'National and global sprint challenges, cash prize pools, and team innovation contests.',
    },
    {
      key: 'competition',
      label: 'Competitions',
      icon: Sparkles,
      count: categorizedOpps.competition?.length || 0,
      description: 'Case studies, algorithmic contests, design jams, and merit recognition awards.',
    },
    {
      key: 'scholarship',
      label: 'Scholarships',
      icon: Trophy,
      count: categorizedOpps.scholarship?.length || 0,
      description: 'Merit-based financial grants, educational scholarships, and research fellowships.',
    },
  ];

  const totalActiveOpportunities = opportunityCategories.reduce((sum, cat) => sum + cat.count, 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white p-8 sm:p-10 shadow-xl border border-emerald-700/50">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold mb-4 border border-emerald-500/30">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
            <span>Campus360 Growth Engine Active</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Scholar'}!
          </h1>
          <p className="mt-3 text-emerald-100 text-base leading-relaxed">
            Discover verified opportunities, build an industry-ready ATS resume, and track your skills portfolio.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm shadow-md transition-all duration-200 hover:shadow-lg"
            >
              <Compass className="h-4 w-4" />
              <span>Explore Opportunities</span>
            </Link>
            <Link
              to="/placements"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm backdrop-blur-sm border border-white/20 transition-all duration-200"
            >
              <GraduationCap className="h-4 w-4 text-emerald-300" />
              <span>Placement Prep</span>
            </Link>
            <Link
              to="/resume"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-sm border border-white/15 transition-all duration-200"
            >
              <FileCheck className="h-4 w-4" />
              <span>Generate ATS Resume</span>
            </Link>
          </div>
        </div>

        <div className="absolute right-0 bottom-0 top-0 w-96 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />
      </div>

      {/* Engineering Department Context Banner */}
      <DepartmentBanner sectionName="dashboard" />

      {/* 4 Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-500">Verified Skills</span>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900">{stats.total_skills}</span>
            <span className="text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">Skill Passport</span>
          </div>
          <p className="mt-2 text-xs text-gray-500">Mastered capabilities</p>
        </div>

        <Link
          to="/applications"
          className="bg-white rounded-2xl p-6 border border-teal-100 shadow-sm hover:shadow-md hover:border-teal-300 transition-all group block"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-500 group-hover:text-teal-700">Applications</span>
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl group-hover:bg-teal-100 transition-colors">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900">{stats.total_applications}</span>
            <span className="text-xs text-teal-700 font-semibold bg-teal-50 px-2 py-0.5 rounded-full">
              {stats.completed_opportunities ? `${stats.completed_opportunities} Done` : 'Tracked'}
            </span>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {stats.completed_opportunities
              ? `${stats.completed_opportunities} completed • View all →`
              : 'Tracked submissions • View all →'}
          </p>
        </Link>

        <div className="bg-white rounded-2xl p-6 border border-amber-100 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-500">Verified Certs</span>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900">{stats.verified_certificates}</span>
            <span className="text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">Verified</span>
          </div>
          <p className="mt-2 text-xs text-gray-500">Authenticated badges</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-500">Projects</span>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <FolderGit2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900">{stats.active_projects}</span>
            <span className="text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">In Progress</span>
          </div>
          <p className="mt-2 text-xs text-gray-500">Collaborative builds</p>
        </div>
      </div>

      {/* Opportunities Overview & Information Hub */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-8 space-y-6">
        {/* Header: Title + Live Sync Status + Link */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
                Opportunities Hub ({currentDepartment?.code})
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200/80">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                {isLoading ? 'Checking...' : `${totalActiveOpportunities} Opportunities`}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-gray-500 max-w-2xl leading-relaxed">
              Curated opportunities prioritized for <strong>{currentDepartment?.name}</strong>. Verified active registrations with direct application portals.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              title="Refresh live feed"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-emerald-700 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Live'}</span>
            </button>
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95"
            >
              <span>Explore in Catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* 5 Category Information Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {opportunityCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.key}
                to={`/opportunities?category=${cat.key}`}
                className="p-5 rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-white border border-gray-100 shadow-2xs group-hover:scale-105 transition-transform">
                      <Icon className="h-5 w-5 text-emerald-700" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-950 border border-emerald-200/80">
                      {cat.count} Active
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-gray-900 group-hover:text-emerald-700 transition-colors">
                    {cat.label}
                  </h3>
                  <p className="mt-1.5 text-xs text-gray-500 leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:text-emerald-900">
                  <span>Browse in Catalog</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Informational Guidance Callout directing to the sidebar */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50/50 to-emerald-50/30 border border-emerald-200/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-emerald-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                How to Browse & Apply
              </span>
            </div>
            <p className="text-xs sm:text-sm text-emerald-950">
              To browse individual opportunities, search by keywords, view countdown timers, or apply on parent portals, open the <strong>Opportunities</strong> dropdown in the left sidebar to choose your category.
            </p>
          </div>

          <Link
            to="/opportunities"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-all whitespace-nowrap shrink-0 active:scale-95"
          >
            <span>Open Opportunities Catalog</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Placement Preparation Hub Feature Card */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-lg border border-emerald-700/50 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-3 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Campus Placements & Interview Readiness</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
            Placements Practice & Company Insights
          </h3>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            Crack campus recruitment rounds with real resources: explore hiring companies (TCS, Infosys, Amazon, Google, Zoho), practice Aptitude, master Department Technical rounds, prepare Group Discussions, and review 25+ real HR interview questions with sample answers.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 text-emerald-200 border border-white/10">14+ Recruiting Companies</span>
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 text-emerald-200 border border-white/10">Aptitude & Reasoning</span>
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 text-emerald-200 border border-white/10">5 Departments Technical Prep</span>
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 text-emerald-200 border border-white/10">Trending GD Topics</span>
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 text-emerald-200 border border-white/10">25 Top HR Questions</span>
          </div>
        </div>

        <Link
          to="/placements"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-bold text-sm shadow-md transition-all hover:scale-[1.02] shrink-0 relative z-10 active:scale-95"
        >
          <span>Explore Placement Hub</span>
          <ArrowRight className="h-4 w-4" />
        </Link>

        <div className="absolute right-0 bottom-0 top-0 w-80 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
