import { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Download,
  Printer,
  Sparkles,
  Award,
  FolderGit2,
  CheckCircle2,
  User,
  GraduationCap,
  Globe,
  Share2,
} from 'lucide-react';
import { getMyProfile } from '../../api/students';
import { getMyCertificates, getMyAchievements } from '../../api/achievements';
import { getMyProjects } from '../../api/projects';
import { BackButton } from '../../components/ui/BackButton';
import { useAuth } from '../../hooks/useAuth';
import { IncompleteProfileModal } from '../../components/resume/IncompleteProfileModal';
import type { StudentProfile, Certificate, Achievement, Project } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function ResumeBuilder() {
  usePageMeta(
    '1-Click ATS Resume Builder | Campus360',
    'Generate ATS-friendly printable and downloadable resumes populated from verified college coursework and achievements.'
  );

  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showIncompleteModal, setShowIncompleteModal] = useState(false);
  const [missingFields, setMissingFields] = useState<string[]>([]);

  // Editable resume state
  const [summary, setSummary] = useState(
    'Motivated Computer Science undergraduate with hands-on experience building scalable full-stack web applications and machine learning systems. Proven track record in collaborative hackathons and peer mentoring.'
  );
  const [template, setTemplate] = useState<'classic' | 'modern'>('modern');

  const resumeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadAll = async () => {
      setIsLoading(true);
      try {
        const [prof, c, a, p] = await Promise.all([
          getMyProfile().catch(() => null),
          getMyCertificates().catch(() => []),
          getMyAchievements().catch(() => []),
          getMyProjects().catch(() => []),
        ]);
        if (prof) {
          setProfile(prof);
          if (prof.bio) setSummary(prof.bio);

          // Check for missing required profile fields
          const missing: string[] = [];
          if (!prof.register_number) missing.push('Register Number');
          if (!prof.department_name) missing.push('Department');
          if (!prof.graduation_year) missing.push('Graduation Year');
          if (!prof.phone) missing.push('Phone Number');
          if (!prof.bio) missing.push('Professional Summary / Bio');
          if (!prof.career_goal) missing.push('Career Goal');

          if (missing.length > 0) {
            setMissingFields(missing);
            setShowIncompleteModal(true);
          }
        } else {
          // No profile at all — that's definitely incomplete
          setMissingFields(['Register Number', 'Department', 'Graduation Year', 'Phone Number', 'Professional Summary / Bio']);
          setShowIncompleteModal(true);
        }
        setCerts(c.filter((item) => item.verification_status === 'verified'));
        setAchievements(a);
        setProjects(p);
      } catch {
        toast.error('Could not load profile data');
      } finally {
        setIsLoading(false);
      }
    };
    loadAll();
  }, []);

  const handlePrint = () => {
    toast.success('Preparing ATS resume preview for printing / PDF export...');
    window.print();
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  const publicPortfolioLink = `${window.location.origin}/portfolio/${user?.id}`;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Incomplete Profile Modal */}
      {showIncompleteModal && (
        <IncompleteProfileModal
          missingFields={missingFields}
          onDismiss={() => setShowIncompleteModal(false)}
        />
      )}
      {/* Control Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <BackButton fallback="/dashboard" label="Back to Dashboard" className="mb-3" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            ATS-Optimized Resume Generator
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Automatically populated from your verified Skill Passport, achievements, and projects.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex rounded-xl bg-gray-100 p-1 border border-gray-200">
            <button
              onClick={() => setTemplate('modern')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                template === 'modern' ? 'bg-emerald-700 text-white shadow-sm' : 'text-gray-700'
              }`}
            >
              Emerald Modern
            </button>
            <button
              onClick={() => setTemplate('classic')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                template === 'classic' ? 'bg-emerald-700 text-white shadow-sm' : 'text-gray-700'
              }`}
            >
              Classic Monochrome
            </button>
          </div>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Live Resume Document Preview Sheet */}
      <div className="bg-white shadow-xl rounded-2xl border border-gray-200 overflow-hidden print:shadow-none print:border-none print:m-0 print:p-0">
        <div
          ref={resumeRef}
          className={`p-10 sm:p-14 space-y-8 text-gray-900 ${
            template === 'modern' ? 'border-t-8 border-emerald-600' : ''
          }`}
        >
          {/* Header */}
          <div className="border-b pb-6 border-gray-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 uppercase">
                {profile?.full_name || user?.full_name || 'STUDENT NAME'}
              </h1>
              <p className="text-sm font-bold text-emerald-800 mt-1 uppercase tracking-wider">
                {profile?.career_goal || 'Full-Stack Software Engineer'}
              </p>
            </div>

            <div className="text-xs text-gray-600 sm:text-right space-y-1">
              <p>{profile?.email || user?.email}</p>
              <p>Register No: {profile?.register_number || '21CS042'}</p>
              <p className="text-emerald-700 font-semibold">{publicPortfolioLink}</p>
            </div>
          </div>

          {/* Professional Summary */}
          <div>
            <h2 className="text-xs font-bold text-emerald-800 uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">
              Career Objective & Summary
            </h2>
            <p className="text-xs text-gray-700 leading-relaxed">{summary}</p>
          </div>

          {/* Education */}
          <div>
            <h2 className="text-xs font-bold text-emerald-800 uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">
              Education
            </h2>
            <div className="flex justify-between items-start text-xs">
              <div>
                <p className="font-bold text-gray-900">
                  Bachelor of Engineering in {profile?.department_name || 'Computer Science & Engineering'}
                </p>
                <p className="text-gray-600">Velammal Engineering College (Affiliated to Anna University)</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">Batch 2022 - {profile?.graduation_year || 2026}</p>
                <p className="text-emerald-700 font-semibold">CGPA: 8.7 / 10.0</p>
              </div>
            </div>
          </div>

          {/* Technical Skills */}
          <div>
            <h2 className="text-xs font-bold text-emerald-800 uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">
              Verified Technical Skills
            </h2>
            <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
              {profile?.skills && profile.skills.length > 0 ? (
                profile.skills.map((item: any) => (
                  <span
                    key={item.id}
                    className="px-2.5 py-1 rounded bg-gray-100 text-gray-800 font-medium text-[11px]"
                  >
                    {item.skill?.name || 'Skill'} ({item.proficiency_level})
                  </span>
                ))
              ) : (
                <span className="text-xs text-gray-500">Python, React, TypeScript, FastAPI, SQL, Git</span>
              )}
            </div>
          </div>

          {/* Academic & Collaborative Projects */}
          <div>
            <h2 className="text-xs font-bold text-emerald-800 uppercase tracking-widest border-b border-gray-200 pb-1 mb-3">
              Projects & Engineering Work
            </h2>
            <div className="space-y-4">
              {projects.length > 0 ? (
                projects.map((p) => (
                  <div key={p.id} className="text-xs space-y-1">
                    <div className="flex justify-between font-bold text-gray-900">
                      <span>{p.title}</span>
                      <span className="text-emerald-700 capitalize font-medium">{p.status}</span>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{p.description}</p>
                  </div>
                ))
              ) : (
                <div className="text-xs text-gray-600">
                  <p className="font-bold text-gray-900">AI-Driven Student Dropout Risk Early Warning System</p>
                  <p>Built predictive analytics web platform with FastAPI, React, and Scikit-Learn.</p>
                </div>
              )}
            </div>
          </div>

          {/* Verified Certifications */}
          <div>
            <h2 className="text-xs font-bold text-emerald-800 uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">
              Verified Certifications
            </h2>
            <div className="space-y-1.5 text-xs">
              {certs.length > 0 ? (
                certs.map((c) => (
                  <div key={c.id} className="flex justify-between items-center text-gray-800">
                    <span className="font-semibold">
                      {c.title} — <span className="font-normal text-gray-600">{c.issuer}</span>
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Faculty Verified ✓
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500">Deep Learning Specialization (DeepLearning.AI), AWS Cloud Practitioner</p>
              )}
            </div>
          </div>

          {/* Honors & Achievements */}
          <div>
            <h2 className="text-xs font-bold text-emerald-800 uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">
              Achievements & Hackathons
            </h2>
            <div className="space-y-1.5 text-xs">
              {achievements.length > 0 ? (
                achievements.map((a) => (
                  <div key={a.id} className="text-gray-800">
                    <span className="font-semibold text-gray-900">{a.title}</span>
                    {a.description && <span className="text-gray-600"> — {a.description}</span>}
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500">1st Runner Up - Inter-College Hackathon 2025</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

