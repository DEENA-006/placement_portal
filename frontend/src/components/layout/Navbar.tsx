import { useState, useRef, useEffect } from 'react';
import { Bell, ChevronDown, LogOut, User, Menu, CheckCircle2, Clock } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../ui/Avatar';
import { BackButton } from '../ui/BackButton';
import toast from 'react-hot-toast';

interface NavbarProps {
  title: string;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  isRead: boolean;
}

export function Navbar({ title, isSidebarOpen = true, onToggleSidebar }: NavbarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: '1',
      title: 'Smart India Hackathon 2026',
      desc: 'Institutional round registration is currently active. Team submissions open.',
      time: '1h ago',
      isRead: false,
    },
    {
      id: '2',
      title: 'Placement Practice Alert',
      desc: 'New TCS and Infosys technical practice mock sets are now live.',
      time: '4h ago',
      isRead: false,
    },
    {
      id: '3',
      title: 'Profile Verification',
      desc: 'Remember to verify your email and complete register number for ATS resumes.',
      time: '1d ago',
      isRead: true,
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    toast.success('All notifications marked as read');
  };

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
  const isDashboardPage = ['/dashboard', '/faculty', '/admin', '/'].includes(normalizedPath);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-gray-200 px-4 sm:px-6 py-3 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        {/* Left side: Menu button (only when sidebar is closed) + Back button + Page Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Menu button: ONLY displayed when the sidebar is closed */}
          {!isSidebarOpen && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-emerald-900 bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 border border-emerald-200/80 transition-all active:scale-95 cursor-pointer shadow-xs font-semibold text-xs sm:text-sm"
              aria-label="Open navigation sidebar"
              title="Open sidebar"
            >
              <Menu className="h-4 w-4 text-emerald-700" />
              <span>Menu</span>
            </button>
          )}

          {/* Responsive Back Button - hidden on the dashboard (first page) */}
          {!isDashboardPage && (
            <BackButton label="Back" variant="pill" />
          )}

          {/* Page Title */}
          <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
            {title}
          </h1>
        </div>

        {/* Right side: Notifications + User Dropdown */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          {/* Notification bell & Interactive Popover */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-xl text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              title="Notifications"
              aria-label="View Campus Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-emerald-500 rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 sm:right-auto sm:left-auto sm:-translate-x-1/2 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`px-4 py-3 hover:bg-gray-50/80 transition-colors ${
                        !item.isRead ? 'bg-emerald-50/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-gray-900 leading-snug">{item.title}</p>
                        <span className="text-[10px] text-gray-400 shrink-0 flex items-center gap-0.5">
                          <Clock className="h-2.5 w-2.5" />
                          {item.time}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="px-4 pt-2 pb-1 border-t border-gray-100 text-center">
                  <span className="text-[11px] text-gray-400 font-medium">
                    Campus Announcements & Opportunities
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* User dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-transparent hover:border-gray-200 hover:bg-gray-50 transition-all cursor-pointer"
            >
              <Avatar name={user?.full_name || 'User'} src={user?.avatar_url} size="sm" />
              <span className="text-sm font-semibold text-gray-700 hidden sm:block max-w-[130px] truncate">
                {user?.full_name}
              </span>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2 border-b border-gray-100 sm:hidden">
                  <p className="text-sm font-semibold text-gray-900 truncate">{user?.full_name}</p>
                  <p className="text-xs text-emerald-600 font-medium capitalize">{user?.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/profile');
                  }}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-900 transition-colors cursor-pointer"
                >
                  <User className="h-4 w-4 text-emerald-600" />
                  My Profile
                </button>
                <hr className="my-1 border-gray-100" />
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                    navigate('/login');
                  }}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
