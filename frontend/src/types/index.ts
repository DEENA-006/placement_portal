// ==================== Core Types ====================

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'faculty' | 'admin';
  account_status: 'active' | 'inactive' | 'suspended';
  avatar_url?: string;
  auth_provider?: string;
  google_id?: string;
  is_email_verified?: boolean;
  college_id?: string;
  created_at: string;
  updated_at?: string;
}

export interface GoogleAuthRequest {
  credential?: string;
  access_token?: string;
  email?: string;
  name?: string;
  picture?: string;
  sub?: string;
  role?: 'student' | 'faculty';
  department_id?: string;
  graduation_year?: number;
  register_number?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  full_name: string;
  email: string;
  password: string;
  role: 'student' | 'faculty';
  register_number?: string;
  department_id?: string;
  graduation_year?: number;
}

export interface SendOtpRequest {
  email: string;
  purpose?: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
  auto_login?: boolean;
  role?: 'student' | 'faculty';
  full_name?: string;
  department_id?: string;
  graduation_year?: number;
  register_number?: string;
}

export interface OtpResponse {
  success: boolean;
  message: string;
  email: string;
  is_email_verified: boolean;
  token_response?: AuthResponse;
}

// ==================== College / Department ====================

export interface College {
  id: string;
  name: string;
  code: string;
  domain?: string;
  status: string;
  created_at: string;
}

export interface Department {
  id: string;
  college_id?: string;
  name: string;
  code: string;
}

// ==================== Student ====================

export interface StudentProfile {
  id: string;
  user_id: string;
  user?: User;
  full_name?: string;
  email?: string;
  register_number?: string;
  department_id?: string;
  department?: Department;
  department_name?: string;
  department_code?: string;
  graduation_year?: number;
  bio?: string;
  phone?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  public_profile_enabled?: boolean;
  career_goal?: string;
  skills?: any[];
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: 'technical' | 'non_technical' | string;
}

export interface StudentSkill {
  id: string;
  student_id: string;
  skill_id: string;
  skill?: Skill;
  proficiency_level: 'beginner' | 'intermediate' | 'advanced' | 'expert' | string;
}

// ==================== Faculty ====================

export interface FacultyProfile {
  id: string;
  user_id: string;
  user?: User;
  department_id?: string;
  department?: Department;
  designation?: string;
  specialization?: string;
}

// ==================== Opportunities ====================

export interface Opportunity {
  id: string;
  college_id?: string;
  title: string;
  organization: string;
  description: string;
  category: string;
  deadline?: string;
  days_left?: number;
  is_expired?: boolean;
  application_url?: string;
  location?: string;
  is_remote?: boolean;
  eligibility?: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | string;
  created_by?: string;
  creator?: User;
  creator_name?: string;
  approved_by?: string;
  approved_at?: string;
  skills?: Skill[];
  required_skills?: Skill[];
  is_bookmarked?: boolean;
  has_applied?: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Application {
  id: string;
  opportunity_id: string;
  opportunity?: Opportunity;
  student_id: string;
  student?: StudentProfile;
  status: 'applied' | 'shortlisted' | 'accepted' | 'selected' | 'rejected' | 'completed' | string;
  notes?: string;
  applied_at: string;
  completion_date?: string;
  completion_proof_url?: string;
  completion_notes?: string;
}

export interface Bookmark {
  id: string;
  opportunity_id: string;
  opportunity?: Opportunity;
  student_id: string;
  created_at: string;
}

// ==================== Projects ====================

export interface Project {
  id: string;
  college_id?: string;
  title: string;
  description: string;
  owner_id: string;
  owner?: User;
  owner_name?: string;
  status: 'open' | 'in_progress' | 'completed' | string;
  max_team_size: number;
  skills?: Skill[];
  required_skills?: Skill[];
  team_members?: TeamMember[];
  tasks?: ProjectTask[];
  milestones?: ProjectMilestone[];
  match_score?: number;
  created_at: string;
  updated_at?: string;
}

export interface TeamMember {
  id: string;
  project_id: string;
  user_id: string;
  user?: User;
  full_name?: string;
  role: 'owner' | 'member' | string;
  status: 'pending' | 'accepted' | 'rejected' | string;
  joined_at?: string;
}

export interface ProjectTask {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  assigned_to?: string;
  assignee?: User;
  status: 'todo' | 'in_progress' | 'done' | string;
  due_date?: string;
  created_at: string;
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  due_date?: string;
  is_completed: boolean;
}

// ==================== Achievements & Certificates ====================

export interface Certificate {
  id: string;
  student_id: string;
  student?: StudentProfile;
  student_name?: string;
  title: string;
  issuer: string;
  issue_date?: string;
  certificate_url?: string;
  file_path?: string;
  verification_status: 'self_reported' | 'pending' | 'verified' | 'rejected' | string;
  verified_by?: string;
  verified_at?: string;
  rejection_reason?: string;
  uploaded_at?: string;
}

export interface Achievement {
  id: string;
  student_id: string;
  title: string;
  description?: string;
  category: string;
  achievement_date?: string;
  verification_status: 'self_reported' | 'pending' | 'verified' | 'rejected' | string;
  evidence_url?: string;
}

// ==================== Notifications & Audit ====================

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user?: User;
  user_name?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details?: string;
  created_at: string;
}

// ==================== API Response Types ====================

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page?: number;
  size?: number;
  limit?: number;
  pages?: number;
}

export interface DashboardStats {
  total_students: number;
  active_students: number;
  total_faculty: number;
  total_opportunities: number;
  opportunities_by_category: Record<string, number>;
  total_applications: number;
  applications_by_status: Record<string, number>;
  top_skills: { name: string; count: number }[];
  verification_stats: Record<string, number>;
  total_projects: number;
  projects_by_status: Record<string, number>;
  total_certificates: number;
}

export interface StudentDashboardStats {
  total_skills: number;
  total_applications: number;
  completed_opportunities?: number;
  verified_certificates: number;
  active_projects: number;
}

export interface FacultyDashboardStats {
  pending_verifications: number;
  active_opportunities: number;
  mentored_projects: number;
}
