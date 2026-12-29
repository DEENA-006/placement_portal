import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Shield,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  GraduationCap,
  Building2,
  Calendar,
  Mail,
  Phone,
  Globe,
  Award,
  Trophy,
  FolderGit2,
  Briefcase,
  ExternalLink,
  X,
  Sparkles,
} from 'lucide-react';
import { getUsers, getUserDetails, updateUserStatus } from '../../api/admin';
import { BackButton } from '../../components/ui/BackButton';
import { Avatar } from '../../components/ui/Avatar';
import type { User } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function ManageUsers() {
  usePageMeta(
    'Manage Campus Users & Accounts | Admin | Campus360',
    'Administrator control to search, inspect profiles, and manage student and faculty accounts.'
  );

  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // User details modal state
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'skills' | 'certificates' | 'projects'>('profile');

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number> = { limit: 50 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await getUsers(params);
      setUsers(res.items || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleStatusChange = async (userId: string, newStatus: string) => {
    try {
      await updateUserStatus(userId, newStatus);
      toast.success(`User status updated to ${newStatus}`);
      loadUsers();
      if (selectedUser && selectedUser.id === userId) {
        setSelectedUser((prev: any) => ({ ...prev, account_status: newStatus }));
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleViewUser = async (userId: string) => {
    setIsLoadingDetails(true);
    setActiveTab('profile');
    try {
      const details = await getUserDetails(userId);
      setSelectedUser(details);
    } catch (err: any) {
      toast.error('Failed to load user details');
    } finally {
      setIsLoadingDetails(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton fallback="/admin" label="Back to Dashboard" className="mb-3" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            User Accounts & Academic Records
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Administrative supervision of all students, faculty members, and coordinators across college departments.
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
            placeholder="Search by student or faculty name, email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
        >
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="faculty">Faculty</option>
          <option value="admin">Administrators</option>
        </select>

        <button
          onClick={loadUsers}
          className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
        >
          Filter
        </button>
      </div>

      {/* Users Table */}
      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Account Status</th>
                  <th className="px-6 py-4">Registered Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.full_name} size="sm" />
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{u.full_name}</p>
                          <p className="text-gray-400 font-mono text-[11px]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full font-bold uppercase text-[10px] tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'faculty'
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold ${
                          u.account_status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {u.account_status === 'active' ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <XCircle className="h-3 w-3 text-red-600" />
                        )}
                        <span className="capitalize">{u.account_status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(u.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {/* View Details Button */}
                        <button
                          type="button"
                          onClick={() => handleViewUser(u.id)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                          title="View student / faculty details"
                        >
                          <Eye className="h-3.5 w-3.5 text-emerald-700" />
                          <span>View Details</span>
                        </button>

                        {/* Status Toggle */}
                        {u.account_status === 'active' ? (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(u.id, 'inactive')}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(u.id, 'active')}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-700 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors cursor-pointer"
                          >
                            Activate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar name={selectedUser.full_name} size="lg" />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-bold">{selectedUser.full_name}</h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                        selectedUser.role === 'admin'
                          ? 'bg-purple-200 text-purple-900'
                          : selectedUser.role === 'faculty'
                          ? 'bg-teal-200 text-teal-900'
                          : 'bg-emerald-200 text-emerald-900'
                      }`}
                    >
                      {selectedUser.role}
                    </span>
                  </div>
                  <p className="text-emerald-200 text-xs mt-0.5 font-mono">{selectedUser.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-xl text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Navigation Tabs (for students) */}
            {selectedUser.role === 'student' && (
              <div className="flex border-b border-gray-200 bg-gray-50/70 px-6 pt-2 gap-2 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`px-4 py-2.5 font-semibold text-xs rounded-t-xl transition-all cursor-pointer ${
                    activeTab === 'profile'
                      ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Academic Profile
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('skills')}
                  className={`px-4 py-2.5 font-semibold text-xs rounded-t-xl transition-all cursor-pointer ${
                    activeTab === 'skills'
                      ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Skills ({selectedUser.student_profile?.skills?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('certificates')}
                  className={`px-4 py-2.5 font-semibold text-xs rounded-t-xl transition-all cursor-pointer ${
                    activeTab === 'certificates'
                      ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Certificates & Achievements ({selectedUser.student_profile?.certificates?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('projects')}
                  className={`px-4 py-2.5 font-semibold text-xs rounded-t-xl transition-all cursor-pointer ${
                    activeTab === 'projects'
                      ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Projects & Applications ({selectedUser.student_profile?.projects?.length || 0})
                </button>
              </div>
            )}

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              {/* STUDENT VIEW */}
              {selectedUser.role === 'student' && selectedUser.student_profile && (
                <>
                  {activeTab === 'profile' && (
                    <div className="space-y-6">
                      {/* Identity & Department Card */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                          <p className="text-gray-500 font-semibold uppercase text-[10px]">Register Number</p>
                          <p className="text-sm font-bold text-emerald-950 font-mono mt-1">
                            {selectedUser.student_profile.register_number || 'Not Registered'}
                          </p>
                        </div>
                        <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                          <p className="text-gray-500 font-semibold uppercase text-[10px]">Department</p>
                          <p className="text-sm font-bold text-emerald-950 mt-1">
                            {selectedUser.student_profile.department_name || 'General Engineering'}
                          </p>
                        </div>
                        <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                          <p className="text-gray-500 font-semibold uppercase text-[10px]">Graduation Year</p>
                          <p className="text-sm font-bold text-emerald-950 mt-1">
                            Class of {selectedUser.student_profile.graduation_year || 2026}
                          </p>
                        </div>
                      </div>

                      {/* Bio & Career Goal */}
                      <div className="bg-white p-5 rounded-2xl border border-gray-200/80 space-y-3">
                        <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-emerald-600" /> Bio & Career Ambition
                        </h4>
                        <p className="text-gray-600 leading-relaxed text-xs">
                          {selectedUser.student_profile.bio || 'No personal bio added yet.'}
                        </p>
                        {selectedUser.student_profile.career_goal && (
                          <div className="mt-2 pt-2 border-t border-gray-100">
                            <span className="font-semibold text-emerald-800">Target Career Goal: </span>
                            <span className="text-gray-700">{selectedUser.student_profile.career_goal}</span>
                          </div>
                        )}
                      </div>

                      {/* Contact & Links */}
                      <div className="bg-white p-5 rounded-2xl border border-gray-200/80 space-y-3">
                        <h4 className="font-bold text-gray-900 text-sm">Portfolio & Contact Details</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Mail className="h-4 w-4 text-gray-400" />
                            <span>{selectedUser.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <span>{selectedUser.student_profile.phone || 'Phone not provided'}</span>
                          </div>
                          {selectedUser.student_profile.linkedin_url && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <Globe className="h-4 w-4 text-gray-400" />
                              <a
                                href={selectedUser.student_profile.linkedin_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-700 hover:underline"
                              >
                                LinkedIn Profile ↗
                              </a>
                            </div>
                          )}
                          {selectedUser.student_profile.github_url && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <Globe className="h-4 w-4 text-gray-400" />
                              <a
                                href={selectedUser.student_profile.github_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-700 hover:underline"
                              >
                                GitHub Profile ↗
                              </a>
                            </div>
                          )}
                        </div>

                        {/* Public Portfolio Direct View */}
                        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            Public Portfolio Status:{' '}
                            <strong className="text-emerald-700">
                              {selectedUser.student_profile.public_profile_enabled ? 'Enabled' : 'Disabled'}
                            </strong>
                          </span>
                          <a
                            href={`/portfolio/${selectedUser.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 text-white font-bold hover:bg-emerald-800 shadow-xs"
                          >
                            <span>Open Public Portfolio</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SKILLS TAB */}
                  {activeTab === 'skills' && (
                    <div className="space-y-4">
                      <h4 className="font-bold text-gray-900 text-sm">Verified Skills & Proficiencies</h4>
                      {selectedUser.student_profile.skills?.length === 0 ? (
                        <p className="text-gray-400 italic">No skills added to passport yet.</p>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {selectedUser.student_profile.skills.map((s: any) => (
                            <div key={s.id} className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                              <p className="font-bold text-gray-900 text-sm">{s.name}</p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] text-gray-400 uppercase">{s.category}</span>
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  {s.proficiency || 'Intermediate'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* CERTIFICATES TAB */}
                  {activeTab === 'certificates' && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm mb-3">Issued Certificates</h4>
                        {selectedUser.student_profile.certificates?.length === 0 ? (
                          <p className="text-gray-400 italic">No certificates submitted yet.</p>
                        ) : (
                          <div className="space-y-2">
                            {selectedUser.student_profile.certificates.map((c: any) => (
                              <div
                                key={c.id}
                                className="p-3 rounded-xl bg-white border border-gray-200 flex items-center justify-between"
                              >
                                <div>
                                  <p className="font-bold text-gray-900 text-sm">{c.title}</p>
                                  <p className="text-gray-500 text-xs">
                                    Issuer: {c.issuer} {c.issue_date && `• ${c.issue_date}`}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                      c.verification_status === 'verified'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : c.verification_status === 'rejected'
                                        ? 'bg-red-100 text-red-800'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {c.verification_status}
                                  </span>
                                  {c.certificate_url && (
                                    <a
                                      href={c.certificate_url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-emerald-600 hover:text-emerald-800 font-semibold"
                                    >
                                      Proof ↗
                                    </a>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <h4 className="font-bold text-gray-900 text-sm mb-3">Extracurricular Achievements</h4>
                        {selectedUser.student_profile.achievements?.length === 0 ? (
                          <p className="text-gray-400 italic">No achievements listed yet.</p>
                        ) : (
                          <div className="space-y-2">
                            {selectedUser.student_profile.achievements.map((a: any) => (
                              <div key={a.id} className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                                <div className="flex items-center justify-between">
                                  <p className="font-bold text-gray-900 text-sm">{a.title}</p>
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 uppercase">
                                    {a.category}
                                  </span>
                                </div>
                                <p className="text-gray-600 mt-1 text-xs">{a.description}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* PROJECTS & APPLICATIONS TAB */}
                  {activeTab === 'projects' && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm mb-3">Project Teams</h4>
                        {selectedUser.student_profile.projects?.length === 0 ? (
                          <p className="text-gray-400 italic">Not enrolled in any student project teams.</p>
                        ) : (
                          <div className="space-y-2">
                            {selectedUser.student_profile.projects.map((p: any, idx: number) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl bg-white border border-gray-200 flex items-center justify-between"
                              >
                                <div>
                                  <p className="font-bold text-gray-900 text-sm">{p.title}</p>
                                  <p className="text-gray-500 text-xs">Role in Team: {p.role}</p>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                                  {p.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <h4 className="font-bold text-gray-900 text-sm mb-3">Opportunity Applications</h4>
                        {selectedUser.student_profile.applications?.length === 0 ? (
                          <p className="text-gray-400 italic">No job or hackathon applications submitted yet.</p>
                        ) : (
                          <div className="space-y-2">
                            {selectedUser.student_profile.applications.map((app: any) => (
                              <div
                                key={app.id}
                                className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between"
                              >
                                <div>
                                  <p className="font-bold text-gray-900 text-sm">{app.opportunity_title}</p>
                                  <p className="text-gray-500 text-xs">Org: {app.organization}</p>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 uppercase">
                                  {app.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* FACULTY VIEW */}
              {selectedUser.role === 'faculty' && selectedUser.faculty_profile && (
                <div className="space-y-6">
                  {/* Faculty Overview */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-teal-50/60 p-4 rounded-2xl border border-teal-100">
                      <p className="text-gray-500 font-semibold uppercase text-[10px]">Academic Designation</p>
                      <p className="text-sm font-bold text-teal-950 mt-1">
                        {selectedUser.faculty_profile.designation || 'Faculty Coordinator'}
                      </p>
                    </div>
                    <div className="bg-teal-50/60 p-4 rounded-2xl border border-teal-100">
                      <p className="text-gray-500 font-semibold uppercase text-[10px]">Department</p>
                      <p className="text-sm font-bold text-teal-950 mt-1">
                        {selectedUser.faculty_profile.department_name || 'Information Technology'}
                      </p>
                    </div>
                    <div className="bg-teal-50/60 p-4 rounded-2xl border border-teal-100">
                      <p className="text-gray-500 font-semibold uppercase text-[10px]">Specialization</p>
                      <p className="text-sm font-bold text-teal-950 mt-1">
                        {selectedUser.faculty_profile.specialization || 'Engineering'}
                      </p>
                    </div>
                  </div>

                  {/* Opportunities Managed */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-200 space-y-3">
                    <h4 className="font-bold text-gray-900 text-sm">
                      Published Department Opportunities ({selectedUser.faculty_profile.opportunities_created?.length || 0})
                    </h4>
                    {selectedUser.faculty_profile.opportunities_created?.length === 0 ? (
                      <p className="text-gray-400 italic">No opportunities created by this faculty coordinator yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {selectedUser.faculty_profile.opportunities_created.map((opp: any) => (
                          <div
                            key={opp.id}
                            className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between"
                          >
                            <div>
                              <p className="font-bold text-gray-900 text-sm">{opp.title}</p>
                              <p className="text-gray-500 text-xs">
                                {opp.organization} • {opp.category}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                opp.status === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {opp.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ADMIN VIEW */}
              {selectedUser.role === 'admin' && (
                <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 space-y-2">
                  <h4 className="font-bold text-purple-950 text-sm">College System Administrator</h4>
                  <p className="text-purple-800 text-xs">
                    This user holds root platform administrative privileges to configure departments, manage faculty and
                    student accounts, approve opportunities, and inspect security audit trails.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 mr-2">Status:</span>
                <span
                  className={`font-bold capitalize text-xs ${
                    selectedUser.account_status === 'active' ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {selectedUser.account_status}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {selectedUser.account_status === 'active' ? (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedUser.id, 'inactive')}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
                  >
                    Deactivate Account
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedUser.id, 'active')}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
                  >
                    Activate Account
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
