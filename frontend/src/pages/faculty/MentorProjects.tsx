import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderGit2, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getProjects } from '../../api/projects';
import { BackButton } from '../../components/ui/BackButton';
import type { Project } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function MentorProjects() {
  usePageMeta(
    'Mentor Projects | Faculty | Campus360',
    'Review student hackathon submissions, guide team sprints, and mentor engineering projects.'
  );

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getProjects({ limit: 30 })
      .then((res) => setProjects(res.items || []))
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <BackButton fallback="/faculty" label="Back to Dashboard" className="mb-3" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Department Project Mentorship
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Guide student project teams, review sprint task completion, and track hackathon prototypes.
        </p>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <FolderGit2 className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No student projects active</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col justify-between hover:border-emerald-300 hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-emerald-100 text-emerald-800">
                    {p.status}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {p.team_members?.length || 1}/{p.max_team_size} members
                  </span>
                </div>

                <h3 className="text-base font-bold text-gray-900 leading-snug">{p.title}</h3>
                <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">{p.description}</p>

                {p.skills && p.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {p.skills.map((sk) => (
                      <span key={sk.id} className="px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-700">
                        {sk.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 mt-4 flex items-center justify-between">
                <span className="text-xs text-gray-400">Created {new Date(p.created_at).toLocaleDateString()}</span>
                <Link
                  to={`/projects/${p.id}`}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
                >
                  Mentor Team <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

