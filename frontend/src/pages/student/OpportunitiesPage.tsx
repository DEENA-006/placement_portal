import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Bookmark,
  Calendar,
  ExternalLink,
  Briefcase,
  Zap,
  Award,
  Trophy,
  Sparkles,
  Globe,
  RefreshCw,
  Clock,
  Building2,
  MapPin,
  Flame,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  getOpportunities,
  toggleBookmark,
  triggerLiveSync,
  getRecommendedByCategory,
} from '../../api/opportunities';
import { BackButton } from '../../components/ui/BackButton';
import { useDepartment } from '../../contexts/DepartmentContext';
import { DepartmentBanner } from '../../components/common/DepartmentBanner';
import { usePageMeta } from '../../components/common/PageMeta';
import { stripHtml } from '../../components/common/RichDescription';
import type { Opportunity } from '../../types';
import toast from 'react-hot-toast';

export function OpportunitiesPage() {
  usePageMeta(
    'College Opportunities & Hackathons | Campus360',
    'Browse verified internships, hackathons, workshops, coding competitions, and scholarships.'
  );

  const { currentDepartment } = useDepartment();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get('category') || '';

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(urlCategory);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [totalCount, setTotalCount] = useState(0);

  const gridTopRef = useRef<HTMLDivElement>(null);

  // Fetch category counts for badge indicators
  const fetchCounts = async () => {
    try {
      const rec = await getRecommendedByCategory(currentDepartment?.code);
      const counts: Record<string, number> = {};
      let total = 0;
      Object.entries(rec).forEach(([k, list]) => {
        const len = Array.isArray(list) ? list.length : 0;
        counts[k] = len;
        total += len;
      });
      counts['all'] = total;
      setCategoryCounts(counts);
    } catch {
      // graceful fallback
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  const fetchOpportunities = async (isInitial = false) => {
    if (isInitial) setIsInitialLoading(true);
    setIsFetching(true);
    try {
      const params: Record<string, string | number> = {
        status: 'approved',
        page: currentPage,
        limit: pageSize,
      };
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;

      const res = await getOpportunities(params);
      setOpportunities(res.items || []);
      setTotalCount(res.total || 0);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load opportunities');
    } finally {
      setIsInitialLoading(false);
      setIsFetching(false);
    }
  };

  // Sync with searchParams without trigger loops
  useEffect(() => {
    const catFromUrl = searchParams.get('category') || '';
    if (catFromUrl !== category) {
      setCategory(catFromUrl);
      setCurrentPage(1);
    }
  }, [searchParams]);

  // Fetch opportunities when category, page, or pageSize changes
  useEffect(() => {
    fetchOpportunities(opportunities.length === 0);
  }, [category, currentPage, pageSize]);

  const handleCategorySelect = (val: string) => {
    if (val === category) return;
    setCategory(val);
    setCurrentPage(1);
    if (val) {
      setSearchParams({ category: val });
    } else {
      setSearchParams({});
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchOpportunities(false);
  };

  const handlePageChange = (newPage: number) => {
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      await triggerLiveSync();
      toast.success('Live opportunities refreshed!');
      await fetchCounts();
      fetchOpportunities(false);
    } catch {
      toast.error('Failed to sync live opportunities');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBookmarkToggle = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await toggleBookmark(id);
      setOpportunities((prev) =>
        prev.map((opp) => (opp.id === id ? { ...opp, is_bookmarked: res.bookmarked } : opp))
      );
      toast.success(res.bookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks');
    } catch {
      toast.error('Could not update bookmark');
    }
  };

  const categories = [
    { value: '', key: 'all', label: 'All Opportunities', icon: Globe },
    { value: 'internship', key: 'internship', label: 'Internships', icon: Briefcase },
    { value: 'hackathon', key: 'hackathon', label: 'Hackathons', icon: Zap },
    { value: 'workshop', key: 'workshop', label: 'Workshops', icon: Award },
    { value: 'scholarship', key: 'scholarship', label: 'Scholarships', icon: Trophy },
    { value: 'competition', key: 'competition', label: 'Competitions', icon: Sparkles },
  ];

  const getPlatformBadge = (url?: string) => {
    if (!url) return 'Campus Host';
    if (url.includes('unstop.com')) return 'Unstop';
    if (url.includes('google.com') || url.includes('summerofcode')) return 'Google';
    if (url.includes('aicte') || url.includes('gov.in') || url.includes('sih')) return 'AICTE';
    if (url.includes('microsoft.com')) return 'Microsoft';
    if (url.includes('amazon.')) return 'Amazon';
    if (url.includes('devfolio.co') || url.includes('ethindia')) return 'Devfolio';
    return 'Official';
  };

  const getCompanyAvatar = (orgName: string) => {
    const clean = orgName.replace(/[^a-zA-Z0-9\s]/g, '').trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : (clean.slice(0, 3) || 'CO').toUpperCase();

    let hash = 0;
    for (let i = 0; i < orgName.length; i++) {
      hash = orgName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const gradients = [
      'from-emerald-700 to-teal-800',
      'from-blue-700 to-indigo-800',
      'from-violet-700 to-purple-800',
      'from-teal-700 to-emerald-900',
      'from-amber-600 to-orange-700',
      'from-slate-700 to-slate-900',
    ];
    return {
      initials,
      gradient: gradients[Math.abs(hash) % gradients.length],
    };
  };

  const getCategoryTheme = (cat?: string) => {
    switch ((cat || '').toLowerCase()) {
      case 'internship':
        return {
          label: 'Internship',
          icon: Briefcase,
          badge: 'bg-blue-100 text-blue-900 border-blue-200',
          accentTop: 'from-blue-500 to-indigo-600',
        };
      case 'hackathon':
        return {
          label: 'Hackathon',
          icon: Zap,
          badge: 'bg-purple-100 text-purple-900 border-purple-200',
          accentTop: 'from-purple-500 to-violet-600',
        };
      case 'workshop':
        return {
          label: 'Workshop',
          icon: Award,
          badge: 'bg-emerald-100 text-emerald-900 border-emerald-200',
          accentTop: 'from-emerald-500 to-teal-600',
        };
      case 'scholarship':
        return {
          label: 'Scholarship',
          icon: Trophy,
          badge: 'bg-amber-100 text-amber-950 border-amber-300',
          accentTop: 'from-amber-400 to-orange-500',
        };
      case 'competition':
        return {
          label: 'Competition',
          icon: Sparkles,
          badge: 'bg-rose-100 text-rose-950 border-rose-200',
          accentTop: 'from-rose-500 to-pink-600',
        };
      default:
        return {
          label: 'Opportunity',
          icon: Globe,
          badge: 'bg-slate-100 text-slate-800 border-slate-200',
          accentTop: 'from-slate-400 to-teal-500',
        };
    }
  };

  const renderDeadlineBadge = (daysLeft?: number | null, deadlineStr?: string) => {
    if (daysLeft === undefined || daysLeft === null) {
      if (!deadlineStr) {
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="h-3 w-3" />
            <span>Rolling</span>
          </span>
        );
      }
      return null;
    }

    if (daysLeft <= 3) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200 shadow-xs">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-600" />
          </span>
          <Flame className="h-3 w-3 text-rose-600" />
          <span>{daysLeft === 1 ? '1 day left!' : `${daysLeft}d left!`}</span>
        </span>
      );
    }

    if (daysLeft <= 7) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-xs">
          <Clock className="h-3 w-3 text-amber-600" />
          <span>{daysLeft}d left</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-xs">
        <Clock className="h-3 w-3 text-emerald-600" />
        <span>{daysLeft}d left</span>
      </span>
    );
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startItem = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Crisp Header: Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton fallback="/dashboard" label="Back to Dashboard" className="mb-2" />
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Opportunities Catalog
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Live Active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 transition-all cursor-pointer disabled:opacity-50"
            title="Refresh live feed"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-emerald-700 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Live'}</span>
          </button>
          <Link
            to="/bookmarks"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 text-xs font-bold transition-all"
          >
            <Bookmark className="h-3.5 w-3.5 text-emerald-600" />
            <span>Bookmarks</span>
          </Link>
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-all"
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>Applications</span>
          </Link>
        </div>
      </div>

      {/* Engineering Branch Banner */}
      <DepartmentBanner sectionName="opportunities" />

      {/* Full-Width Elongated Category Navigation Dock */}
      <div className="w-full overflow-x-auto pb-1 pt-0.5 scrollbar-none">
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/90 shadow-2xs min-w-max">
          {categories.map((c) => {
            const Icon = c.icon;
            const isActive = category === c.value;
            const count = categoryCounts[c.key];

            return (
              <button
                key={c.key}
                type="button"
                onClick={() => handleCategorySelect(c.value)}
                className={`relative inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-150 whitespace-nowrap cursor-pointer select-none shrink-0 ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-950 border border-emerald-300 shadow-xs font-black'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/90 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                />
                <span className="tracking-tight">
                  {c.label}
                </span>

                {count !== undefined && count > 0 && (
                  <span
                    className={`shrink-0 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold leading-none ${
                      isActive
                        ? 'bg-emerald-200/90 text-emerald-950 border border-emerald-300/80 shadow-xs'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Unified Search Bar */}
      <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5 w-full">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search opportunities by title, organization, or skills..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 font-medium"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-all shadow-xs cursor-pointer active:scale-95"
          >
            Search
          </button>
        </form>
      </div>

      {/* Grid Anchor for Smooth Scroll */}
      <div ref={gridTopRef} />

      {/* Grid of Opportunities */}
      {isInitialLoading ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
          <p className="mt-3 text-sm text-gray-500">Loading opportunities catalog...</p>
        </div>
      ) : opportunities.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-16 text-center shadow-xs">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full w-14 h-14 mx-auto flex items-center justify-center mb-3">
            <Search className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-gray-900">No active opportunities matched</h3>
          <p className="mt-1 text-xs text-gray-500 max-w-sm mx-auto">
            Try adjusting your search terms or category filter.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('');
              setCurrentPage(1);
              setSearchParams({});
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-all cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className={`space-y-6 transition-opacity duration-200 ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {opportunities.map((opp) => {
              const avatar = getCompanyAvatar(opp.organization || 'Campus Host');
              const catTheme = getCategoryTheme(opp.category);
              const CatIcon = catTheme.icon;
              const cleanDescription = stripHtml(opp.description);

              return (
                <div
                  key={opp.id}
                  className="bg-white rounded-3xl border border-gray-200/90 hover:border-emerald-500/80 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group relative"
                >
                  {/* Subtle Top Category Accent Rim */}
                  <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${catTheme.accentTop}`} />

                  <div className="p-6 space-y-4">
                    {/* Top Row: Company Avatar + Category + Bookmark */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {/* Branded Company Avatar Monogram */}
                        <div
                          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${avatar.gradient} text-white font-black text-xs flex items-center justify-center shadow-xs shrink-0 tracking-wider`}
                        >
                          {avatar.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-800 truncate leading-tight" title={opp.organization}>
                            {opp.organization || 'Verified Host'}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${catTheme.badge} shrink-0`}>
                              <CatIcon className="h-2.5 w-2.5 shrink-0" />
                              <span>{catTheme.label}</span>
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 shrink-0">
                              {getPlatformBadge(opp.application_url)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Bookmark Button alone on right - Zero clashing */}
                      <button
                        type="button"
                        onClick={(e) => handleBookmarkToggle(opp.id, e)}
                        className={`p-2 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                          opp.is_bookmarked
                            ? 'bg-amber-50 text-amber-600 border-amber-300'
                            : 'bg-slate-50 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 border-slate-200'
                        }`}
                        title={opp.is_bookmarked ? 'Bookmarked' : 'Add to bookmarks'}
                        aria-label="Bookmark opportunity"
                      >
                        <Bookmark
                          className={`h-4 w-4 ${opp.is_bookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
                        />
                      </button>
                    </div>

                    {/* Opportunity Title */}
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-emerald-800 transition-colors line-clamp-2 leading-snug">
                        <Link
                          to={`/opportunities/${opp.id}`}
                          className="hover:underline"
                          title="View opportunity details"
                        >
                          {opp.title}
                        </Link>
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-medium">
                          <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                          <span>{opp.location || 'Online'}</span>
                        </span>
                        {opp.is_remote && (
                          <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                            Remote / Virtual
                          </span>
                        )}
                        {/* Days Left Badge placed inline cleanly */}
                        {renderDeadlineBadge(opp.days_left, opp.deadline)}
                      </div>
                    </div>

                    {/* Clean Description Snippet (Zero HTML Tag Leakage) */}
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed font-normal">
                      {cleanDescription || 'Verified campus opportunity with direct application tracking and department approval.'}
                    </p>

                    {/* Skills Tags */}
                    {opp.skills && opp.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {opp.skills.slice(0, 4).map((sk) => (
                          <span
                            key={sk.id}
                            className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-emerald-50 text-emerald-950 border border-emerald-200/80"
                          >
                            {sk.name}
                          </span>
                        ))}
                        {opp.skills.length > 4 && (
                          <span className="px-2 py-1 rounded-lg text-[10px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-200">
                            +{opp.skills.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer with Direct Links */}
                  <div className="px-5 py-3.5 bg-slate-50/90 border-t border-slate-200 flex items-center justify-between text-xs text-slate-700 gap-2">
                    <div className="flex items-center gap-1.5 font-bold shrink-0 min-w-0 truncate flex-1">
                      <Calendar className="h-3.5 w-3.5 text-emerald-800 shrink-0" />
                      <span className="truncate text-slate-800 font-semibold">
                        {opp.deadline
                          ? `Closes ${new Date(opp.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
                          : 'Rolling'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/opportunities/${opp.id}`}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-black text-slate-800 bg-white hover:bg-slate-100 hover:text-slate-950 border border-slate-300 shadow-2xs transition-colors whitespace-nowrap shrink-0 text-center cursor-pointer"
                      >
                        Details
                      </Link>
                      <a
                        href={opp.application_url || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-emerald-900 hover:bg-emerald-950 active:bg-black text-white shadow-xs transition-all whitespace-nowrap shrink-0 text-center cursor-pointer min-w-[72px]"
                        title="Open official host application portal"
                      >
                        <span>Apply</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Clean Pagination & See More Dock */}
          {totalCount > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Range Indicator */}
              <div className="text-xs sm:text-sm text-gray-600 font-medium">
                Showing <span className="font-bold text-gray-900">{startItem}</span> to{' '}
                <span className="font-bold text-gray-900">{endItem}</span> of{' '}
                <span className="font-bold text-emerald-700">{totalCount}</span> opportunities
              </div>

              {/* Numbered Page Buttons: Page 1 to Page N */}
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                {/* Previous Button */}
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs active:scale-95"
                  title="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Prev</span>
                </button>

                {/* Page Numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                  const isCurrent = p === currentPage;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      className={`min-w-[34px] h-8 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs ${
                        isCurrent
                          ? 'bg-emerald-100 text-emerald-950 border border-emerald-300 font-extrabold shadow-xs scale-105'
                          : 'bg-white text-gray-700 hover:bg-slate-100 border border-gray-200'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}

                {/* Next Button */}
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs active:scale-95"
                  title="Next page"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Page Size Selector */}
              <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                <span>Show:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs"
                >
                  <option value={6}>6 per page</option>
                  <option value={9}>9 per page</option>
                  <option value={12}>12 per page</option>
                  <option value={24}>24 per page</option>
                </select>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
