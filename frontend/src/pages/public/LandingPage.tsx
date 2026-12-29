import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  Compass,
  Award,
  FolderGit2,
  FileCheck,
  ArrowRight,
  Menu,
  X,
  Target,
  CheckCircle2,
  LogIn,
  UserPlus,
  BookOpen,
} from 'lucide-react';
import { usePageMeta } from '../../components/common/PageMeta';

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  usePageMeta(
    'Campus360 | Integrated Student Success & Placement Platform',
    'Campus360 centralizes hackathons, internships, verified skill passports, ATS resumes, and real-time placement prep for colleges.'
  );

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col max-w-full overflow-x-hidden">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          {/* Logo (Clickable linking to Homepage) */}
          <Link
            to="/"
            title="Campus360 Homepage"
            className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-xl"
          >
            <div className="p-2.5 bg-emerald-600 rounded-2xl shadow-md shadow-emerald-600/30 group-hover:bg-emerald-700 transition-colors">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight group-hover:text-emerald-900 transition-colors">
                Campus360
              </span>
              <span className="block text-[10px] font-bold text-emerald-700 tracking-wider uppercase">
                Student Success Platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            <a
              href="#features"
              className="text-sm font-semibold text-gray-600 hover:text-emerald-700 transition-colors"
            >
              Features
            </a>
            <a
              href="#growth-loop"
              className="text-sm font-semibold text-gray-600 hover:text-emerald-700 transition-colors"
            >
              How It Works
            </a>
            <Link
              to="/opportunities"
              className="text-sm font-semibold text-gray-600 hover:text-emerald-700 transition-colors"
            >
              Opportunities
            </Link>
            <Link
              to="/placements"
              className="text-sm font-semibold text-gray-600 hover:text-emerald-700 transition-colors"
            >
              Placement Hub
            </Link>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-emerald-800 hover:text-emerald-950 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-md shadow-emerald-700/20 transition-all hover:shadow-lg active:scale-95"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Hamburger Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2.5 rounded-xl text-gray-700 hover:text-emerald-800 hover:bg-emerald-50 border border-gray-200 active:scale-95 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Responsive Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-gray-200 bg-white/98 backdrop-blur-xl animate-in slide-in-from-top-2 duration-200 shadow-xl">
            <nav className="px-5 pt-3 pb-6 space-y-3">
              <div className="space-y-1">
                <a
                  href="#features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  <span>Platform Features</span>
                </a>
                <a
                  href="#growth-loop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                >
                  <BookOpen className="h-4 w-4 text-emerald-600" />
                  <span>How It Works (Flywheel)</span>
                </a>
                <Link
                  to="/opportunities"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                >
                  <Compass className="h-4 w-4 text-emerald-600" />
                  <span>Explore Opportunities</span>
                </Link>
                <Link
                  to="/placements"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                >
                  <Target className="h-4 w-4 text-emerald-600" />
                  <span>Placement Prep Hub</span>
                </Link>
              </div>

              <hr className="border-gray-100 my-2" />

              {/* Mobile Auth CTAs */}
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all text-center"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-md shadow-emerald-700/20 transition-all text-center"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Create Account</span>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section - Emerald Green Theme */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-950 via-emerald-900 to-teal-950 text-white py-16 sm:py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
            <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="truncate">One Campus. Connected Opportunities. Verified Growth.</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight max-w-4xl mx-auto leading-tight sm:leading-none">
            Transform College Activities Into{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200">
              Measurable Career Growth
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base lg:text-lg text-emerald-100 font-normal leading-relaxed px-2">
            Campus360 centralizes scattered hackathons, internships, and workshops into a verified skill passport, automated ATS resume builder, and team collaboration engine.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto w-full px-4 sm:px-0">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-extrabold text-sm sm:text-base shadow-xl shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <span>Join Your College Portal</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm sm:text-base backdrop-blur-md border border-white/20 transition-all text-center active:scale-95"
            >
              <span>Demo Logins Available</span>
            </Link>
          </div>
        </div>

        {/* Ambient background glows with max-w-full to prevent horizontal scroll */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] max-w-full h-[400px] bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* 4 Core Pillars of Campus360 */}
      <section id="features" className="py-16 sm:py-20 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">
              Complete Feature Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Built for Students, Faculty & Administration
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-md transition-all space-y-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl w-fit">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Opportunity Discovery</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Centralized feed of internships, hackathons, workshops, and competitions with verified department approvals.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-md transition-all space-y-4">
              <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl w-fit">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Verified Skill Passport</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Multi-tier verification for certificates and hackathon awards with direct faculty batch review workflow.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-md transition-all space-y-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl w-fit">
                <FolderGit2 className="h-6 w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Project Team Finder</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Skill-tag matching algorithms pair developers, designers, and data scientists for hackathons and academic builds.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-md transition-all space-y-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl w-fit">
                <FileCheck className="h-6 w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">1-Click ATS Resume</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Export clean, ATS-optimized PDF resumes and shareable public student portfolios automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The Campus360 Growth Loop */}
      <section id="growth-loop" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-3xl p-8 sm:p-12 lg:p-14 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl text-center md:text-left">
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-widest block">
                The Campus360 Flywheel
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
                Discover Opportunities → Build Skills → Verify Achievements → Get Hired.
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                Engineered for college departments in India. Faculty spend 70% less time chasing WhatsApp submissions, while students graduate with proven portfolios.
              </p>
            </div>

            <Link
              to="/register"
              id="pilot"
              className="w-full md:w-auto px-8 py-4 rounded-2xl bg-white text-emerald-950 hover:bg-emerald-50 font-extrabold text-sm shadow-lg transition-all text-center flex-shrink-0 active:scale-95"
            >
              Join the Campus Pilot
            </Link>
          </div>
        </div>
      </section>

      {/* Footer with Dynamic Copyright Year */}
      <footer className="mt-auto py-8 bg-gray-50 border-t border-gray-100 text-center text-xs text-gray-500 px-4">
        <p>&copy; {new Date().getFullYear()} Campus360 • Velammal Engineering College. All rights reserved.</p>
        <p className="mt-1 text-slate-700 font-semibold">Autonomous Institution Affiliated to Anna University • Approved by AICTE, New Delhi</p>
      </footer>
    </div>
  );
}
