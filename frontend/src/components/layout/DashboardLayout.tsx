import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { clsx } from 'clsx';
import { usePageMeta } from '../common/PageMeta';

interface DashboardLayoutProps {
  title?: string;
}

export function DashboardLayout({ title = 'Dashboard' }: DashboardLayoutProps) {
  usePageMeta(
    title,
    `Campus360 ${title} - Integrated student success, verified skill passport, and placement training.`
  );

  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });

  // Close sidebar on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Accessible Skip Link for Screen Readers and Keyboard Navigation (WCAG 2.4.1 / 1.3.2) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-emerald-800 focus:text-white focus:rounded-xl focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 font-bold text-sm"
      >
        Skip to main content
      </a>

      {/* Mobile backdrop for responsive sidebar (screens < lg) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs z-30 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Responsive Sidebar with prominent Close Button visible on all screens */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area - dynamically adjusts padding when sidebar is open or closed */}
      <div
        className={clsx(
          'flex-1 flex flex-col min-w-0 transition-all duration-300',
          sidebarOpen ? 'lg:pl-64' : 'pl-0'
        )}
      >
        <Navbar
          title={title}
          isSidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />
        <main id="main-content" tabIndex={-1} className="p-4 sm:p-6 lg:p-8 flex-1 focus:outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
