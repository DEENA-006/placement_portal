import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  GraduationCap,
  Plus,
  Trash2,
  ExternalLink,
  Save,
  CheckCircle2,
  Share2,
  Globe,
  ShieldCheck,
  ShieldAlert,
  Phone,
  Hash,
  Calendar,
  Briefcase,
  Sparkles,
  Award,
  Edit3,
  Check,
  AlertCircle,
  ArrowRight,
  Copy,
  Building2,
  Layers,
  FileCheck,
  Compass,
  Star,
  Zap,
} from 'lucide-react';
import { getMyProfile, updateProfile, getSkills, addStudentSkill, removeStudentSkill } from '../../api/students';
import { BackButton } from '../../components/ui/BackButton';
import { useAuth } from '../../hooks/useAuth';
import { useDepartment } from '../../contexts/DepartmentContext';
import type { StudentProfile, Skill } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function ProfilePage() {
  usePageMeta(
    'My Profile & Skill Passport | Campus360',
    'Manage your academic details, verified skills, contact information, and public portfolio settings.'
  );

  const { user, refreshUser } = useAuth();
  const { currentDepartment, departments, selectDepartment, openDeptModal } = useDepartment();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Active view tab: 'details' or 'skills'
  const [activeTab, setActiveTab] = useState<'details' | 'skills'>('details');

  // Form states matching ATS Resume requirements
  const [fullName, setFullName] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [graduationYear, setGraduationYear] = useState<number | string>(2026);
  const [bio, setBio] = useState('');
  const [careerGoal, setCareerGoal] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [publicProfile, setPublicProfile] = useState(true);

  // Skill add modal / controls
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [proficiency, setProficiency] = useState('intermediate');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [prof, skills] = await Promise.all([getMyProfile(), getSkills()]);
      setProfile(prof);
      setAllSkills(skills);

      setFullName(prof.full_name || user?.full_name || '');
      setRegisterNumber(prof.register_number || '');
      setPhone(prof.phone || '');
      setGraduationYear(prof.graduation_year || 2026);
      setBio(prof.bio || '');
      setCareerGoal(prof.career_goal || '');
      setGithubUrl(prof.github_url || '');
      setLinkedinUrl(prof.linkedin_url || '');
      setPortfolioUrl(prof.portfolio_url || '');
      setPublicProfile(prof.public_profile_enabled ?? true);
      if (skills.length > 0) setSelectedSkillId(skills[0].id);
    } catch {
      toast.error('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await updateProfile({
        full_name: fullName.trim() || undefined,
        register_number: registerNumber.trim() || undefined,
        phone: phone.trim() || undefined,
        graduation_year: Number(graduationYear) || 2026,
        department_id: currentDepartment?.id,
        bio: bio.trim(),
        career_goal: careerGoal.trim(),
        github_url: githubUrl.trim(),
        linkedin_url: linkedinUrl.trim(),
        portfolio_url: portfolioUrl.trim(),
        public_profile_enabled: publicProfile,
      });
      setProfile(updated);
      toast.success('✓ Profile details saved successfully! ATS Resume is ready.');
      refreshUser?.();
      loadData();
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to update profile';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSkill = async () => {
    if (!selectedSkillId) return;
    try {
      await addStudentSkill(selectedSkillId, proficiency);
      toast.success('Skill added to profile');
      loadData();
    } catch {
      toast.error('Skill already added or failed to save');
    }
  };

  const handleRemoveSkill = async (id: string) => {
    try {
      await removeStudentSkill(id);
      toast.success('Skill removed');
      loadData();
    } catch {
      toast.error('Failed to remove skill');
    }
  };

  const copyPortfolioLink = () => {
    const url = `${window.location.origin}/portfolio/${user?.id}`;
    navigator.clipboard.writeText(url);
    toast.success('Public portfolio link copied to clipboard!');
  };

  // ATS Resume readiness criteria calculation
  const atsCriteria = [
    { label: 'Register Number / Roll No', isFilled: Boolean(registerNumber.trim()) },
    { label: 'Phone Number', isFilled: Boolean(phone.trim()) },
    { label: 'Target Career Goal', isFilled: Boolean(careerGoal.trim()) },
    { label: 'Professional Summary / Bio', isFilled: Boolean(bio.trim()) },
  ];
  const completedAtsCount = atsCriteria.filter((c) => c.isFilled).length;
  const atsPercent = Math.round((completedAtsCount / atsCriteria.length) * 100);

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block animate-spin rounded-full h-9 w-9 border-4 border-emerald-600 border-t-transparent" />
        <p className="mt-3 text-xs text-slate-600 font-bold">Loading student profile data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <BackButton fallback="/dashboard" label="Back to Dashboard" />
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Student Profile Settings
        </span>
      </div>

      {/* ========================================================================= */}
      {/* 1. MASTER IDENTITY HERO BANNER                                            */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden relative">
        {/* Architectural Backdrop Mesh */}
        <div className="h-44 sm:h-52 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 relative overflow-hidden">
          {/* Ambient Lighting Circles */}
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-80 h-32 bg-teal-400/15 blur-2xl pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

          {/* Top Right Quick Badges */}
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Verified Student
            </span>
          </div>
        </div>

        {/* Floating Identity & Avatar Row */}
        <div className="px-6 sm:px-10 pb-8 pt-0 relative">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6 -mt-16 sm:-mt-20">
            {/* Avatar & Core Identity */}
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left">
              {/* Large Avatar Squircle */}
              <div className="relative">
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.full_name}
                    className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl object-cover border-4 border-white shadow-xl ring-2 ring-emerald-500/30 bg-white"
                  />
                ) : (
                  <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-800 border-4 border-white text-white flex items-center justify-center font-black text-4xl shadow-xl ring-2 ring-emerald-500/30">
                    {(profile?.full_name || user?.full_name || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                {user?.is_email_verified && (
                  <div
                    className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-1.5 rounded-full border-2 border-white shadow-md"
                    title="Verified Email & Account"
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                  </div>
                )}
              </div>

              {/* Names & Headline */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {profile?.full_name || user?.full_name}
                  </h1>
                  {user?.auth_provider === 'google' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600" /> Google SSO
                    </span>
                  )}
                </div>

                {/* Target Career Headline */}
                <p className="text-sm font-extrabold text-emerald-800 flex items-center justify-center sm:justify-start gap-1.5">
                  <Briefcase className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>{careerGoal || profile?.career_goal || 'Engineering Candidate & Tech Builder'}</span>
                </p>

                {/* Academic Metadata Chips */}
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap text-xs text-slate-600 pt-1">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                    <Hash className="h-3 w-3 text-emerald-700" />
                    {registerNumber ? `Reg: ${registerNumber}` : 'Register Number Pending'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                    <GraduationCap className="h-3 w-3 text-emerald-700" />
                    {currentDepartment?.code || 'CSE'} • Class of {graduationYear}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {profile?.email || user?.email}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-end shrink-0">
              <a
                href={`/portfolio/${user?.id}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs shadow-2xs transition-all cursor-pointer"
                title="View recruiter public portfolio page"
              >
                <Globe className="h-4 w-4 text-emerald-700" />
                <span>Public Portfolio</span>
                <ExternalLink className="h-3 w-3 text-emerald-600" />
              </a>

              <button
                type="button"
                onClick={copyPortfolioLink}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold text-xs transition-all cursor-pointer shadow-2xs"
                title="Copy shareable link"
              >
                <Share2 className="h-4 w-4 text-slate-600" />
                <span>Share Link</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN 2-COLUMN RESPONSIVE LAYOUT (Sidebar 4 cols / Main Workspace 8 cols) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ======================================================================= */}
        {/* LEFT COLUMN: OVERVIEW WIDGETS & ATS STATUS (4 cols)                     */}
        {/* ======================================================================= */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card 1: ATS Resume Creator Readiness Widget */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 rounded-xl text-emerald-800">
                  <FileCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 leading-tight">ATS Resume Status</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Recruiter export readiness</p>
                </div>
              </div>
              <span className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                atsPercent === 100
                  ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                  : 'bg-orange-100 text-orange-950 border-orange-300'
              }`}>
                {atsPercent}%
              </span>
            </div>

            {/* Visual Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  atsPercent === 100 ? 'bg-emerald-600' : 'bg-gradient-to-r from-orange-500 to-amber-500'
                }`}
                style={{ width: `${atsPercent}%` }}
              />
            </div>

            {/* Criteria Checklist */}
            <div className="space-y-2 pt-1">
              {atsCriteria.map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-bold transition-colors ${
                    item.isFilled
                      ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-950'
                      : 'bg-orange-50/70 border-orange-200/80 text-orange-950'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.isFilled ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 shrink-0">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Done
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-orange-700 shrink-0">
                      <AlertCircle className="h-4 w-4 text-orange-600" /> Missing
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Direct Link to ATS Creator */}
            <Link
              to="/resume"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white font-extrabold text-xs shadow-xs transition-all cursor-pointer"
            >
              <span>Generate ATS-Optimized Resume</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Card 2: Academic & Department Information */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-emerald-700" /> Academic Enrolment
              </h3>
              <button
                type="button"
                onClick={openDeptModal}
                className="text-[11px] font-extrabold text-emerald-800 hover:underline cursor-pointer"
              >
                Switch Branch
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500">Institution</span>
                <p className="font-extrabold text-slate-900 text-xs sm:text-sm">Velammal Engineering College</p>
                <p className="text-[11px] text-slate-600">Autonomous • Affiliated to Anna University</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Department</span>
                  <span className="font-black text-slate-900 text-sm block mt-0.5">{currentDepartment?.code || 'CSE'}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Graduation</span>
                  <span className="font-black text-slate-900 text-sm block mt-0.5">Batch of {graduationYear}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Recruiter Privacy & Public Link */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-emerald-700" /> Recruiter Discovery
            </h3>

            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="text-xs font-bold text-slate-900">Public Portfolio</p>
                <p className="text-[11px] text-slate-500">Allow campus recruiters to view portfolio</p>
              </div>
              <input
                type="checkbox"
                id="sidebar_public_toggle"
                checked={publicProfile}
                onChange={(e) => setPublicProfile(e.target.checked)}
                className="h-5 w-5 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded cursor-pointer shrink-0"
              />
            </div>

            {publicProfile && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-1.5 p-2.5 rounded-xl bg-slate-100 text-slate-700 font-mono text-[11px] truncate">
                  <span className="truncate">{window.location.origin}/portfolio/{user?.id}</span>
                </div>
                <button
                  type="button"
                  onClick={copyPortfolioLink}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5 text-slate-600" />
                  <span>Copy Public Portfolio URL</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ======================================================================= */}
        {/* RIGHT COLUMN: MAIN WORKSPACE WITH CLEAN TABS (8 cols)                   */}
        {/* ======================================================================= */}
        <div className="lg:col-span-8 space-y-6">
          {/* Segmented View Switcher Tabs (21st.dev Style) */}
          <div className="bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === 'details'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80 font-black'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Edit3 className={`h-4 w-4 ${activeTab === 'details' ? 'text-emerald-700' : 'text-slate-500'}`} />
              <span>Edit Profile Details</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === 'skills'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80 font-black'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Award className={`h-4 w-4 ${activeTab === 'skills' ? 'text-emerald-700' : 'text-slate-500'}`} />
              <span>Verified Skill Passport</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === 'skills' ? 'bg-emerald-100 text-emerald-950' : 'bg-slate-200 text-slate-700'
              }`}>
                {profile?.skills?.length || 0}
              </span>
            </button>
          </div>

          {/* ===================================================================== */}
          {/* TAB 1: EDIT COMPLETE PROFILE FORM                                     */}
          {/* ===================================================================== */}
          {activeTab === 'details' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Group A: Career Objectives & Executive Bio */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-100 rounded-xl text-emerald-800">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900">Career Objectives & Summary</h3>
                      <p className="text-xs text-slate-500">Your executive headline and summary for ATS screening</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-extrabold px-2.5 py-1 bg-orange-100 text-orange-950 rounded-full border border-orange-200 shrink-0">
                    Mandatory for Resume
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Target Career Goal / Professional Title <span className="text-red-500">*</span></span>
                      <span className="text-[11px] text-slate-400 font-normal">Headline on ATS Resume</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={careerGoal}
                      onChange={(e) => setCareerGoal(e.target.value)}
                      placeholder="e.g. Full-Stack Developer, AI/ML Engineer, Cloud Solutions Architect, Embedded Systems Engineer"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Professional Summary / Bio <span className="text-red-500">*</span></span>
                      <span className="text-[11px] text-slate-400 font-normal">{bio.length} characters</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="e.g. Motivated Computer Science undergraduate with hands-on experience building scalable web applications and distributed systems. Proven track record in collaborative hackathons and peer technical mentoring."
                      className="w-full p-4 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 leading-relaxed"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Tip: Keep it concise (2-4 sentences) highlighting your technical specializations and campus achievements.
                    </p>
                  </div>
                </div>
              </div>

              {/* Group B: Academic & Identification */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="p-2 bg-emerald-100 rounded-xl text-emerald-800">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Academic & Identification</h3>
                    <p className="text-xs text-slate-500">Campus credentials verified by department examination cell</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Aravind Subramanian"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Register Number / Roll No <span className="text-red-500">*</span></span>
                      <span className="text-[10px] font-bold text-orange-800 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">ATS Required</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={registerNumber}
                      onChange={(e) => setRegisterNumber(e.target.value)}
                      placeholder="e.g., 21CS042 or 927621104001"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      Enrolled Department <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={currentDepartment?.id || ''}
                      onChange={(e) => {
                        const selected = departments.find((d) => d.id === e.target.value);
                        if (selected) selectDepartment(selected);
                      }}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white font-medium text-slate-900"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      Graduation Year <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min={2020}
                      max={2035}
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="e.g., 2026"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Group C: Contact Details */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="p-2 bg-emerald-100 rounded-xl text-emerald-800">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Contact Information</h3>
                    <p className="text-xs text-slate-500">Official contact records for interview calls and offers</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Phone Number <span className="text-red-500">*</span></span>
                      <span className="text-[10px] font-bold text-orange-800 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">ATS Required</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g., +91 98765 43210"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Email Address</span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Verified</span>
                    </label>
                    <input
                      type="email"
                      disabled
                      value={profile?.email || user?.email || ''}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-500 cursor-not-allowed font-medium font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Group D: Online Portfolios & Profiles */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="p-2 bg-emerald-100 rounded-xl text-emerald-800">
                    <Globe className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Online Portfolios & Profiles</h3>
                    <p className="text-xs text-slate-500">Showcase your GitHub repositories, code submissions, and LinkedIn</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      GitHub Profile URL
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/your-username"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      LinkedIn Profile URL
                    </label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/your-profile"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      Personal Portfolio / Website URL
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://yourportfolio.dev"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Floating Bottom Save Action Bar */}
              <div className="sticky bottom-6 z-20 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 p-4 shadow-xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Changes automatically synchronize with your ATS Resume.</span>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-7 py-3 rounded-xl font-black text-sm bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Profile Details'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ===================================================================== */}
          {/* TAB 2: VERIFIED SKILL PASSPORT                                        */}
          {/* ===================================================================== */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              {/* Add Skill Control Box */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-100 rounded-xl text-emerald-800">
                      <Award className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900">Add Technical Competency</h3>
                      <p className="text-xs text-slate-500">Skills populate your ATS keywords and placement eligibility</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex-1 w-full">
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Select Skill</label>
                    <select
                      value={selectedSkillId}
                      onChange={(e) => setSelectedSkillId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white font-medium text-slate-900"
                    >
                      {allSkills.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-full sm:w-48">
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Proficiency Level</label>
                    <select
                      value={proficiency}
                      onChange={(e) => setProficiency(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white font-medium text-slate-900 capitalize"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>

                  <div className="w-full sm:w-auto pt-0 sm:pt-4">
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm bg-emerald-800 text-white hover:bg-emerald-900 active:bg-emerald-950 transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Skill</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Skills Display Cards */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-base font-black text-slate-900">Active Skill Passport</h3>
                  <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-950 rounded-full border border-emerald-300">
                    {profile?.skills?.length || 0} Competencies
                  </span>
                </div>

                {/* Skills Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {profile?.skills?.map((item: any) => {
                    const level = (item.proficiency_level || 'intermediate').toLowerCase();
                    const levelColor =
                      level === 'expert'
                        ? 'bg-purple-100 text-purple-900 border-purple-200'
                        : level === 'advanced'
                        ? 'bg-emerald-100 text-emerald-950 border-emerald-200'
                        : 'bg-blue-100 text-blue-950 border-blue-200';

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-emerald-400 hover:shadow-md transition-all flex items-center justify-between gap-3 group"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <h4 className="text-sm font-black text-slate-900 truncate group-hover:text-emerald-800 transition-colors">
                            {item.skill?.name}
                          </h4>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-md border ${levelColor}`}>
                              {item.proficiency_level}
                            </span>
                            {item.verified && (
                              <span className="flex items-center gap-0.5 text-[10px] text-teal-800 font-bold bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                                <CheckCircle2 className="h-3 w-3 text-teal-600" /> Verified
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(item.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer shrink-0"
                          title="Remove Skill"
                          aria-label={`Remove ${item.skill?.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}

                  {(!profile?.skills || profile.skills.length === 0) && (
                    <div className="col-span-full py-12 text-center space-y-2">
                      <div className="p-3 bg-slate-100 text-slate-400 rounded-full w-12 h-12 mx-auto flex items-center justify-center">
                        <Award className="h-6 w-6" />
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        No skills added to your Skill Passport yet. Select from the dropdown above to add your competencies.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
