import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Briefcase,
  FolderGit2,
  Award,
  Trophy,
  User,
  LogOut,
  X,
  FileText,
  Bookmark,
  FileCheck,
  CheckCircle2,
  PlusCircle,
  BarChart3,
  Users,
  Building2,
  ScrollText,
  ChevronDown,
  Globe,
  Zap,
  Sparkles,
  GraduationCap,
  Target,
  Brain,
  MessageSquare,
  Video,
  Bot,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../ui/Avatar';
import { clsx } from 'clsx';

const opportunitySubLinks = [
  { to: '/opportunities', label: 'All Opportunities', icon: Globe, category: '' },
  { to: '/opportunities?category=internship', label: 'Internships', icon: Briefcase, category: 'internship' },
  { to: '/opportunities?category=workshop', label: 'Workshops', icon: Award, category: 'workshop' },
  { to: '/opportunities?category=hackathon', label: 'Hackathons', icon: Zap, category: 'hackathon' },
  { to: '/opportunities?category=competition', label: 'Competition', icon: Sparkles, category: 'competition' },
  { to: '/opportunities?category=scholarship', label: 'Scholarships', icon: Trophy, category: 'scholarship' },
];

const placementSubLinks = [
  { to: '/placements', label: 'Overview', icon: Target },
  { to: '/placements/ai-coach', label: 'Interview Preparation', icon: Brain },
  { to: '/placements/aptitude', label: 'Aptitude Practice', icon: Brain },
  { to: '/placements/technical', label: 'Technical Round', icon: Zap },
  { to: '/placements/gd', label: 'Group Discussion', icon: MessageSquare },
  { to: '/placements/hr', label: 'HR Interview', icon: Users },
  { to: '/placements/mock', label: 'Mock Interviews', icon: Video },
];

const studentLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/opportunities', label: 'Opportunities', icon: Briefcase },
  { to: '/applications', label: 'My Applications', icon: FileText },
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/certificates', label: 'Certificates', icon: Award },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/resume', label: 'ATS Resume', icon: FileCheck },
  { to: '/placements', label: 'Placements', icon: GraduationCap },
  { to: '/profile', label: 'My Profile', icon: User },
];

const facultyLinks = [
  { to: '/faculty', label: 'Dashboard', icon: Home },
  { to: '/faculty/opportunities', label: 'Manage Opportunities', icon: Briefcase },
  { to: '/faculty/create-opportunity', label: 'Create Opportunity', icon: PlusCircle },
  { to: '/faculty/verify-certificates', label: 'Verify Certificates', icon: CheckCircle2 },
  { to: '/faculty/mentor-projects', label: 'Mentor Projects', icon: FolderGit2 },
];

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: BarChart3 },
  { to: '/admin/users', label: 'Manage Users', icon: Users },
  { to: '/admin/departments', label: 'Departments', icon: Building2 },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentCategory = searchParams.get('category') || '';
  const isOpportunitiesPath = location.pathname.startsWith('/opportunities');
  const isPlacementsPath = location.pathname.startsWith('/placements');

  const [isOppDropdownOpen, setIsOppDropdownOpen] = useState(isOpportunitiesPath);
  const [isPlacementsDropdownOpen, setIsPlacementsDropdownOpen] = useState(isPlacementsPath);

  useEffect(() => {
    if (isOpportunitiesPath) {
      setIsOppDropdownOpen(true);
    }
  }, [isOpportunitiesPath]);

  useEffect(() => {
    if (isPlacementsPath) {
      setIsPlacementsDropdownOpen(true);
    }
  }, [isPlacementsPath]);

  const links =
    user?.role === 'admin' ? adminLinks : user?.role === 'faculty' ? facultyLinks : studentLinks;

  return (
    <aside
      className={clsx(
        'fixed left-0 top-0 h-screen w-64 bg-emerald-900 text-white flex flex-col z-40 transition-transform duration-300 ease-in-out shadow-2xl overflow-hidden',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      {/* Header with Logo & Responsive Cross/Close Button */}
      <div className="px-4 sm:px-5 py-4 flex items-center justify-between border-b border-emerald-800/80 bg-emerald-950/40 shrink-0">
        <Link
          to="/"
          title="Campus360 Homepage"
          className="flex items-center gap-2.5 min-w-0 group hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-emerald-400 rounded-xl p-1 -m-1"
        >
          <div className="p-2 bg-emerald-700 group-hover:bg-emerald-600 rounded-xl shadow-xs shrink-0 flex items-center justify-center transition-colors">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <span className="text-lg font-bold tracking-tight block text-white leading-tight truncate group-hover:text-emerald-200 transition-colors">Campus360</span>
            <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-semibold block truncate">Student Success</span>
          </div>
        </Link>

        {/* Responsive Cross / Close Button - Visible on all screen sizes for seamless sidebar toggle */}
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 sm:p-2 rounded-xl bg-emerald-800/70 hover:bg-emerald-700 active:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-700/60 shadow-xs transition-all duration-150 active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400/50 shrink-0 flex items-center justify-center"
          title="Close Navigation Sidebar"
          aria-label="Close navigation sidebar"
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>

      {/* Navigation Links List */}
      <nav aria-label="Main Campus Navigation" className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <ul className="space-y-1">
          {links.map((link) => {
            // Special Dropdown for Opportunities (Student Portal)
            if (link.to === '/opportunities') {
              return (
                <li key={link.to} className="space-y-1">
                  <div
                    className={clsx(
                      'flex items-center justify-between rounded-xl text-sm font-semibold transition-all duration-150 select-none group',
                      isOpportunitiesPath
                        ? 'bg-emerald-950 text-white font-bold shadow-xs border border-emerald-500/40'
                        : 'text-emerald-50 hover:bg-emerald-950/60 hover:text-white'
                    )}
                  >
                    <Link
                      to="/opportunities"
                      onClick={() => {
                        setIsOppDropdownOpen(true);
                        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                          onClose?.();
                        }
                      }}
                      className="flex items-center gap-3 flex-1 min-w-0 px-3.5 py-2.5 text-inherit"
                    >
                      <link.icon
                        className={clsx(
                          'h-5 w-5 shrink-0 transition-colors',
                          isOpportunitiesPath ? 'text-white' : 'text-emerald-200 group-hover:text-white'
                        )}
                      />
                      <span className="truncate">{link.label}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsOppDropdownOpen((prev) => !prev);
                      }}
                      className={clsx(
                        'p-2 mr-1 rounded-lg transition-colors cursor-pointer',
                        isOpportunitiesPath
                          ? 'text-white hover:text-white hover:bg-emerald-900'
                          : 'text-emerald-200 hover:text-white hover:bg-emerald-950/60'
                      )}
                      title={isOppDropdownOpen ? 'Collapse sub-menu' : 'Expand sub-menu'}
                      aria-label={isOppDropdownOpen ? 'Collapse sub-menu' : 'Expand sub-menu'}
                    >
                      <ChevronDown
                        className={clsx(
                          'h-4 w-4 transition-transform duration-200',
                          isOppDropdownOpen && 'rotate-180'
                        )}
                      />
                    </button>
                  </div>

                  {/* Opportunities Sub-Menu Dropdown */}
                  {isOppDropdownOpen && (
                    <ul className="mt-1 ml-5 pl-3 border-l border-emerald-700/60 space-y-1 py-1">
                      {opportunitySubLinks.map((sub) => {
                        const SubIcon = sub.icon;
                        const isSubActive =
                          isOpportunitiesPath &&
                          ((sub.category === '' && !currentCategory) || currentCategory === sub.category);
                        return (
                          <li key={sub.to}>
                            <Link
                              to={sub.to}
                              onClick={() => {
                                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                  onClose?.();
                                }
                              }}
                              className={clsx(
                                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 group',
                                isSubActive
                                  ? 'bg-emerald-800 text-white font-bold border border-emerald-600 shadow-xs'
                                  : 'text-emerald-100 hover:bg-emerald-800/70 hover:text-white'
                              )}
                            >
                              <SubIcon
                                className={clsx(
                                  'h-3.5 w-3.5 shrink-0 transition-colors',
                                  isSubActive ? 'text-white' : 'text-emerald-300 group-hover:text-white'
                                )}
                              />
                              <span className="flex-1 truncate">{sub.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            }

            // Special Dropdown for Placements (Student Portal)
            if (link.to === '/placements') {
              return (
                <li key={link.to} className="space-y-1">
                  <div
                    className={clsx(
                      'flex items-center justify-between rounded-xl text-sm font-semibold transition-all duration-150 select-none group',
                      isPlacementsPath
                        ? 'bg-emerald-950 text-white font-bold shadow-xs border border-emerald-500/40'
                        : 'text-emerald-50 hover:bg-emerald-950/60 hover:text-white'
                    )}
                  >
                    <Link
                      to="/placements"
                      onClick={() => {
                        setIsPlacementsDropdownOpen(true);
                        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                          onClose?.();
                        }
                      }}
                      className="flex items-center gap-3 flex-1 min-w-0 px-3.5 py-2.5 text-inherit"
                    >
                      <link.icon
                        className={clsx(
                          'h-5 w-5 shrink-0 transition-colors',
                          isPlacementsPath ? 'text-white' : 'text-emerald-200 group-hover:text-white'
                        )}
                      />
                      <span className="truncate">{link.label}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsPlacementsDropdownOpen((prev) => !prev);
                      }}
                      className={clsx(
                        'p-2 mr-1 rounded-lg transition-colors cursor-pointer',
                        isPlacementsPath
                          ? 'text-white hover:text-white hover:bg-emerald-900'
                          : 'text-emerald-200 hover:text-white hover:bg-emerald-950/60'
                      )}
                      title={isPlacementsDropdownOpen ? 'Collapse sub-menu' : 'Expand sub-menu'}
                      aria-label={isPlacementsDropdownOpen ? 'Collapse sub-menu' : 'Expand sub-menu'}
                    >
                      <ChevronDown
                        className={clsx(
                          'h-4 w-4 transition-transform duration-200',
                          isPlacementsDropdownOpen && 'rotate-180'
                        )}
                      />
                    </button>
                  </div>

                  {/* Placements Sub-Menu Dropdown */}
                  {isPlacementsDropdownOpen && (
                    <ul className="mt-1 ml-5 pl-3 border-l border-emerald-700/60 space-y-1 py-1">
                      {placementSubLinks.map((sub) => {
                        const SubIcon = sub.icon;
                        const isSubActive = location.pathname === sub.to;
                        return (
                          <li key={sub.to}>
                            <Link
                              to={sub.to}
                              onClick={() => {
                                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                  onClose?.();
                                }
                              }}
                              className={clsx(
                                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 group',
                                isSubActive
                                  ? 'bg-emerald-800 text-white font-bold border border-emerald-600 shadow-xs'
                                  : 'text-emerald-100 hover:bg-emerald-800/70 hover:text-white'
                              )}
                            >
                              <SubIcon
                                className={clsx(
                                  'h-3.5 w-3.5 shrink-0 transition-colors',
                                  isSubActive ? 'text-white' : 'text-emerald-300 group-hover:text-white'
                                )}
                              />
                              <span className="flex-1 truncate">{sub.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            }

            return (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/dashboard' || link.to === '/faculty' || link.to === '/admin'}
                  onClick={() => {
                    // On mobile screens, auto-close sidebar when link is clicked
                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                      onClose?.();
                    }
                  }}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 group',
                      isActive
                        ? 'bg-emerald-800 text-white font-bold shadow-xs border border-emerald-600'
                        : 'text-emerald-100 hover:bg-emerald-800/70 hover:text-white'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <link.icon
                        className={clsx(
                          'h-5 w-5 shrink-0 transition-colors',
                          isActive ? 'text-white' : 'text-emerald-300 group-hover:text-white'
                        )}
                      />
                      <span className="truncate">{link.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User profile & Logout footer */}
      <div className="px-3 py-3.5 border-t border-emerald-800/80 bg-emerald-950/40 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-emerald-900/50 border border-emerald-800/60">
          <Avatar name={user?.full_name || 'User'} src={user?.avatar_url} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate">{user?.full_name}</p>
            <p className="text-xs text-emerald-300 capitalize font-medium">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-bold text-emerald-100 hover:bg-emerald-800 hover:text-white transition-all duration-150 mt-1.5 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
