import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  UserPlus,
  Layers,
  Sparkles,
} from 'lucide-react';
import { getProject, joinProject, createTask, createMilestone } from '../../api/projects';
import { BackButton } from '../../components/ui/BackButton';
import { useAuth } from '../../hooks/useAuth';
import { usePageMeta } from '../../components/common/PageMeta';
import type { Project } from '../../types';
import toast from 'react-hot-toast';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);

  usePageMeta(
    project?.title ? `${project.title} | Projects | Campus360` : 'Project Details | Campus360',
    project?.description?.slice(0, 160) || 'Student project workspace, backlog, and team collaboration on Campus360.'
  );

  const [isLoading, setIsLoading] = useState(true);

  // New task form state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);

  // New milestone form state
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);

  const loadProject = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await getProject(id);
      setProject(data);
    } catch {
      toast.error('Failed to load project details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const handleJoin = async () => {
    if (!id) return;
    try {
      await joinProject(id);
      toast.success('Join request sent to project owner!');
      loadProject();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to request joining');
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newTaskTitle.trim()) return;
    try {
      await createTask(id, { title: newTaskTitle, status: 'todo' });
      toast.success('Task added to backlog');
      setNewTaskTitle('');
      setShowTaskModal(false);
      loadProject();
    } catch {
      toast.error('Failed to create task');
    }
  };

  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newMilestoneTitle.trim()) return;
    try {
      await createMilestone(id, { title: newMilestoneTitle, is_completed: false });
      toast.success('Milestone created');
      setNewMilestoneTitle('');
      setShowMilestoneModal(false);
      loadProject();
    } catch {
      toast.error('Failed to add milestone');
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (!project) return null;

  const isOwner = project.owner_id === user?.id;
  const isMember = project.team_members?.some((m) => m.user_id === user?.id && m.status === 'accepted');
  const isPending = project.team_members?.some((m) => m.user_id === user?.id && m.status === 'pending');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <BackButton fallback="/projects" label="Back to Projects" />
      </div>

      {/* Main Project Banner */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-100 text-emerald-800">
                {project.status}
              </span>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-emerald-600" /> Max Team Size: {project.max_team_size}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              {project.title}
            </h1>
            <p className="text-sm text-gray-600 leading-relaxed">{project.description}</p>
          </div>

          <div>
            {isOwner ? (
              <span className="inline-block px-4 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                You are Project Owner
              </span>
            ) : isMember ? (
              <span className="inline-block px-4 py-2 rounded-xl text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200">
                Active Teammate
              </span>
            ) : isPending ? (
              <span className="inline-block px-4 py-2 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                Join Request Pending
              </span>
            ) : (
              <button
                onClick={handleJoin}
                className="px-6 py-2.5 rounded-xl font-bold text-sm bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-all flex items-center gap-2"
              >
                <UserPlus className="h-4 w-4" />
                <span>Request to Join Team</span>
              </button>
            )}
          </div>
        </div>

        {/* Required Skills */}
        {project.skills && project.skills.length > 0 && (
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Required Technical Skills
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.skills.map((sk) => (
                <span
                  key={sk.id}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200"
                >
                  {sk.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Two columns: Team Members + Kanban/Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Team Members List */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-600" />
              <span>Team Members ({project.team_members?.length || 0})</span>
            </h3>
          </div>

          <div className="space-y-3">
            {project.team_members?.map((tm) => (
              <div
                key={tm.id}
                className="p-3 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-gray-900">{tm.full_name || 'Student'}</p>
                  <p className="text-xs text-gray-400 capitalize">{tm.role} • {tm.status}</p>
                </div>
                {tm.status === 'accepted' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Clock className="h-4 w-4 text-amber-500" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Project Tasks & Milestones */}
        <div className="md:col-span-2 space-y-6">
          {/* Tasks */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-600" />
                <span>Sprint Tasks ({project.tasks?.length || 0})</span>
              </h3>
              {(isOwner || isMember) && (
                <button
                  onClick={() => setShowTaskModal(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Task
                </button>
              )}
            </div>

            <div className="space-y-2">
              {project.tasks?.length === 0 ? (
                <p className="text-xs text-gray-400 py-3 text-center">No tasks added yet.</p>
              ) : (
                project.tasks?.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{t.title}</p>
                      {t.description && <p className="text-xs text-gray-500">{t.description}</p>}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase ${
                        t.status === 'done'
                          ? 'bg-emerald-100 text-emerald-800'
                          : t.status === 'in_progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Milestones */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <span>Project Milestones ({project.milestones?.length || 0})</span>
              </h3>
              {(isOwner || isMember) && (
                <button
                  onClick={() => setShowMilestoneModal(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Milestone
                </button>
              )}
            </div>

            <div className="space-y-2">
              {project.milestones?.length === 0 ? (
                <p className="text-xs text-gray-400 py-3 text-center">No milestones set yet.</p>
              ) : (
                project.milestones?.map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between"
                  >
                    <p className="text-sm font-semibold text-gray-800">{m.title}</p>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        m.is_completed ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {m.is_completed ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900">Add Project Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <input
                type="text"
                required
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g. Build authentication endpoints"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Milestone Modal */}
      {showMilestoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900">Add Milestone</h3>
            <form onSubmit={handleCreateMilestone} className="space-y-3">
              <input
                type="text"
                required
                value={newMilestoneTitle}
                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                placeholder="e.g. Alpha prototype release for internal demo"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMilestoneModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Save Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

