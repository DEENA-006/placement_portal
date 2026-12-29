import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  GraduationCap,
  Award,
  FolderGit2,
  Globe,
  CheckCircle2,
  ShieldCheck,
  Code2,
  ExternalLink,
} from 'lucide-react';
import { getPublicProfile } from '../../api/students';
import { BackButton } from '../../components/ui/BackButton';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function PublicPortfolio() {
  const { userId } = useParams<{ userId: string }>();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isForbidden, setIsForbidden] = useState(false);

  usePageMeta(
    data?.full_name ? `${data.full_name} | Verified Portfolio` : 'Student Portfolio | Campus360',
    data?.bio || 'Campus360 Verified Student Academic & Skills Portfolio'
  );

  useEffect(() => {
    if (!userId) return;
    setIsLoading(true);
    getPublicProfile(userId)
      .then(setData)
      .catch((err) => {
        if (err.response?.status === 403) {
          setIsForbidden(true);
        } else {
          toast.error('Student portfolio not found');
        }
      })
      .finally(() => setIsLoading(false));
  }, [userId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (isForbidden) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 bg-amber-50 text-amber-600 rounded-full mb-3">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Portfolio is Private</h2>
        <p className="text-xs text-gray-500 max-w-sm mt-1">
          This student has disabled public profile sharing or restricted profile visibility.
        </p>
        <Link to="/" className="mt-4 text-xs font-bold text-emerald-700 hover:underline">
          Return to Campus360 Home
        </Link>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-gray-50 to-gray-50 text-gray-900 pb-20">
      {/* Top Branding Bar */}
      <header className="px-6 py-4 flex items-center justify-between text-white border-b border-emerald-800/60 max-w-5xl mx-auto">
        <div className="flex items-center gap-4">
          <BackButton fallback="/" label="Back" variant="outline" className="bg-emerald-900/60 text-emerald-100 border-emerald-700 hover:bg-emerald-800 hover:text-white" />
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-emerald-400" />
            <span className="font-extrabold text-base tracking-tight hidden sm:inline">Campus360 Verified Portfolio</span>
          </Link>
        </div>
        <span className="text-xs text-emerald-300 font-semibold flex items-center gap-1">
          <ShieldCheck className="h-4 w-4 text-emerald-400" /> Faculty Verified
        </span>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-8 space-y-8">
        {/* Profile Identity Card */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-gray-200/80 space-y-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <div className="h-24 w-24 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white text-3xl font-black shadow-lg">
              {data.full_name?.charAt(0) || 'S'}
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  {data.full_name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Verified Scholar
                </span>
              </div>
              <p className="text-sm font-bold text-emerald-800">
                {data.career_goal || 'Software Engineering & Cloud Architecture'}
              </p>
              <p className="text-xs text-gray-500 max-w-xl pt-2 leading-relaxed">
                {data.bio || 'Computer Science student at Velammal Engineering College.'}
              </p>

              {/* Social Links (No private email/phone exposed per specification) */}
              <div className="flex items-center justify-center sm:justify-start gap-3 pt-3">
                {data.github_url && (
                  <a
                    href={data.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <Code2 className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                )}
                {data.linkedin_url && (
                  <a
                    href={data.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {data.portfolio_url && (
                  <a
                    href={data.portfolio_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <Globe className="h-4 w-4" />
                    <span>Website</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Verified Skills */}
          {data.skills && data.skills.length > 0 && (
            <div className="pt-6 border-t border-gray-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                Verified Skill Passport
              </h2>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((s: any) => (
                  <span
                    key={s.id || s.name}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-950 border border-emerald-200"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Projects */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200/80 space-y-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <FolderGit2 className="h-5 w-5 text-emerald-600" />
            <span>Academic & Collaborative Projects</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.projects && data.projects.length > 0 ? (
              data.projects.map((p: any) => (
                <div key={p.id} className="p-5 rounded-2xl bg-gray-50 border border-gray-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-900 text-sm">{p.title}</h3>
                    <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      {p.role || 'Member'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{p.description}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400">No public projects showcase available.</p>
            )}
          </div>
        </div>

        {/* Verified Certifications */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200/80 space-y-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Award className="h-5 w-5 text-emerald-600" />
            <span>Verified Certifications</span>
          </h2>
          <div className="space-y-2.5">
            {data.certificates && data.certificates.length > 0 ? (
              data.certificates.map((c: any) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{c.title}</p>
                    <p className="text-gray-500">{c.issuer}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Verified
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400">No public certificates available.</p>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-gray-200/80 bg-white/50 text-center text-xs text-gray-500">
        <p>&copy; {new Date().getFullYear()} Campus360 • Velammal Engineering College. All rights reserved.</p>
      </footer>
    </div>
  );
}
