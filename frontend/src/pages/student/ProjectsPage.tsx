import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderGit2,
  Users,
  Plus,
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import { getProjects, createProject, getRecommendedProjects } from '../../api/projects';
import { BackButton } from '../../components/ui/BackButton';
import { getSkills } from '../../api/students';
import type { Project, Skill } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function ProjectsPage() {
  usePageMeta(
    'Student Projects & Team Finder | Campus360',
    'Discover student hackathon teams, showcase technical builds, and connect with peer developers.'
  );

  const [activeTab, setActiveTab] = useState<'all' | 'recommended'>('all');
  const [projects, setProjects] = useState<Project[]>([]);
  const [recommended, setRecommended] = useState<any[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal create state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTeamSize, setNewTeamSize] = useState(4);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadAll();
    getSkills().then(setSkills).catch(() => {});
  }, []);

  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [projRes, recRes] = await Promise.all([
        getProjects({ limit: 20 }),
        getRecommendedProjects().catch(() => []),
      ]);
      setProjects(projRes.items || []);
      setRecommended(recRes || []);
    } catch {
      toast.error('Failed to load projects');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error('Project title is required');
      return;
    }
    setIsCreating(true);
    try {
      await createProject({
        title: newTitle,
        description: newDesc,
        max_team_size: newTeamSize,
        skill_ids: selectedSkills,
      });
      toast.success('Project idea published! Teammates can now discover you.');
      setShowCreateModal(false);
      setNewTitle('');
      setNewDesc('');
      setSelectedSkills([]);
      loadAll();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to create project');
    } finally {
      setIsCreating(false);
    }
  };

  const toggleSkillSelect = (id: string) => {
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton fallback="/dashboard" label="Back to Dashboard" className="mb-3" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Project Collaboration & Team Finder
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Form high-impact project teams with students having complementary technical skills.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Publish Project Idea</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'all'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>All Projects ({projects.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('recommended')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'recommended'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Sparkles className="h-4 w-4 text-emerald-600" />
          <span>Recommended For My Skills ({recommended.length})</span>
        </button>
      </div>

      {/* Grid of Projects */}
      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : activeTab === 'recommended' ? (
        recommended.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
            <Sparkles className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-gray-900">No skill-matched projects yet</h3>
            <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
              Add more technical skills to your profile to get matched with active project teams.
            </p>
            <Link
              to="/profile"
              className="mt-4 inline-block px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-bold text-xs hover:bg-emerald-100"
            >
              Update Profile Skills
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommended.map((match) => {
              const p = match.project || match;
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border-2 border-emerald-300 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden"
                >
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300">
                    {Math.round(match.match_score || 75)}% Skill Match
                  </div>
                  <div className="space-y-3">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-gray-100 text-gray-700">
                      {p.status || 'open'}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 hover:text-emerald-700">
                      <Link to={`/projects/${p.id}`}>{p.title}</Link>
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-gray-100 mt-4 flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-emerald-600" /> Max Team: {p.max_team_size || 5}
                    </span>
                    <Link
                      to={`/projects/${p.id}`}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
                    >
                      View Team <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <FolderGit2 className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No projects published yet</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            Be the first to publish a project idea and invite talented peers to build it with you.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all p-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-emerald-50 text-emerald-800">
                    {p.status}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {p.team_members?.length || 1}/{p.max_team_size} members
                  </span>
                </div>

                <h3 className="text-base font-bold text-gray-900 hover:text-emerald-700">
                  <Link to={`/projects/${p.id}`}>{p.title}</Link>
                </h3>
                <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
                  {p.description}
                </p>

                {p.skills && p.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {p.skills.map((sk) => (
                      <span
                        key={sk.id}
                        className="px-2 py-0.5 rounded text-[11px] font-medium bg-gray-100 text-gray-700"
                      >
                        {sk.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 mt-4 flex items-center justify-between text-xs">
                <span className="text-gray-400">Owner: {p.owner_name || 'Student'}</span>
                <Link
                  to={`/projects/${p.id}`}
                  className="font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
                >
                  Details <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border border-gray-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900">Publish New Project Idea</h3>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. AI-Based Realtime Plant Disease Detection System"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Project Description & Goals
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe your vision, architecture, and what teammates will be responsible for."
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Max Team Capacity
                </label>
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={newTeamSize}
                  onChange={(e) => setNewTeamSize(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Required Teammate Skills (Select matching tags)
                </label>
                <div className="max-h-36 overflow-y-auto p-2 border border-gray-200 rounded-xl flex flex-wrap gap-1.5 bg-gray-50/50">
                  {skills.map((s) => {
                    const isSelected = selectedSkills.includes(s.id);
                    return (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => toggleSkillSelect(s.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                          isSelected
                            ? 'bg-emerald-700 text-white shadow-xs font-bold'
                            : 'bg-white border border-gray-200 text-gray-700 hover:border-emerald-300'
                        }`}
                      >
                        {isSelected && '✓ '}
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                >
                  {isCreating ? 'Publishing...' : 'Publish Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

