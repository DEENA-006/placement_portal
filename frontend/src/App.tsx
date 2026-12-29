import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { DepartmentProvider } from './contexts/DepartmentContext';
import { DepartmentModal } from './components/common/DepartmentModal';
import { useAuth } from './hooks/useAuth';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { PublicLayout } from './components/layout/PublicLayout';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { PublicPortfolio } from './pages/public/PublicPortfolio';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { OpportunitiesPage } from './pages/student/OpportunitiesPage';
import { OpportunityDetailPage } from './pages/student/OpportunityDetailPage';
import { BookmarksPage } from './pages/student/BookmarksPage';
import { ApplicationsPage } from './pages/student/ApplicationsPage';
import { ProjectsPage } from './pages/student/ProjectsPage';
import { ProjectDetailPage } from './pages/student/ProjectDetailPage';
import { CertificatesPage } from './pages/student/CertificatesPage';
import { AchievementsPage } from './pages/student/AchievementsPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { ResumeBuilder } from './pages/student/ResumeBuilder';
import { PlacementsPage } from './pages/student/PlacementsPage';
import { AptitudePracticePage } from './pages/student/AptitudePracticePage';
import { TechnicalPracticePage } from './pages/student/TechnicalPracticePage';
import { MockInterviewPage } from './pages/student/MockInterviewPage';
import { GDPracticePage } from './pages/student/GDPracticePage';
import { HRInterviewPage } from './pages/student/HRInterviewPage';
import { PlacementAICoachPage } from './pages/student/PlacementAICoachPage';

// Faculty Pages
import { FacultyDashboard } from './pages/faculty/FacultyDashboard';
import { ManageOpportunities } from './pages/faculty/ManageOpportunities';
import { CreateOpportunity } from './pages/faculty/CreateOpportunity';
import { VerifyCertificates } from './pages/faculty/VerifyCertificates';
import { MentorProjects } from './pages/faculty/MentorProjects';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageUsers } from './pages/admin/ManageUsers';
import { ManageDepartments } from './pages/admin/ManageDepartments';
import { AuditLogs } from './pages/admin/AuditLogs';

// Route Guards
function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'faculty') return <Navigate to="/faculty" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <DepartmentProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
          <DepartmentModal />
          <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/portfolio/:userId" element={<PublicPortfolio />} />

          {/* Student Protected Routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['student', 'faculty', 'admin']}>
                <DashboardLayout title="Student Success Portal" />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<StudentDashboard />} />
            <Route path="/opportunities" element={<OpportunitiesPage />} />
            <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/resume" element={<ResumeBuilder />} />
            <Route path="/placements" element={<PlacementsPage />} />
            <Route path="/placements/ai-coach" element={<PlacementAICoachPage />} />
            <Route path="/placements/aptitude" element={<AptitudePracticePage />} />
            <Route path="/placements/technical" element={<TechnicalPracticePage />} />
            <Route path="/placements/gd" element={<GDPracticePage />} />
            <Route path="/placements/hr" element={<HRInterviewPage />} />
            <Route path="/placements/mock" element={<MockInterviewPage />} />
          </Route>

          {/* Faculty Protected Routes */}
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                <DashboardLayout title="Faculty & Coordinator Workspace" />
              </ProtectedRoute>
            }
          >
            <Route index element={<FacultyDashboard />} />
            <Route path="opportunities" element={<ManageOpportunities />} />
            <Route path="create-opportunity" element={<CreateOpportunity />} />
            <Route path="verify-certificates" element={<VerifyCertificates />} />
            <Route path="mentor-projects" element={<MentorProjects />} />
          </Route>

          {/* Admin Protected Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout title="Campus Administrator Center" />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="departments" element={<ManageDepartments />} />
            <Route path="audit-logs" element={<AuditLogs />} />
          </Route>

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      </DepartmentProvider>
    </AuthProvider>
  );
}

export default App;
