import { Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/AuthContext'
import { CitizenLayout } from '@/app/layouts/CitizenLayout'
import { AuthorityLayout } from '@/app/layouts/AuthorityLayout'
import { LandingPage } from '@/pages/public/LandingPage'
import { CommunityMapPage } from '@/pages/public/CommunityMapPage'
import { HelpSupportPage } from '@/pages/public/HelpSupportPage'
import { NotFoundPage, UnauthorizedPage } from '@/pages/public/SystemPages'
import { ForgotPasswordPage, LoginPage, RegisterPage } from '@/pages/auth/AuthPages'
import { CitizenDashboardPage } from '@/pages/citizen/CitizenDashboardPage'
import { ReportProblemPage } from '@/pages/citizen/ReportProblemPage'
import { MyComplaintsPage } from '@/pages/citizen/MyComplaintsPage'
import { ComplaintDetailsPage } from '@/pages/citizen/ComplaintDetailsPage'
import { CitizenProfilePage, NotificationsPage } from '@/pages/citizen/CitizenProfilePage'
import { AuthorityDashboardPage } from '@/pages/authority/AuthorityDashboardPage'
import { AuthorityComplaintsPage } from '@/pages/authority/AuthorityComplaintsPage'
import { AuthorityComplaintDetailPage } from '@/pages/authority/AuthorityComplaintDetailPage'
import { AuthorityAIReviewPage } from '@/pages/authority/AuthorityAIReviewPage'
import { AuthorityMapPage } from '@/pages/authority/AuthorityMapPage'
import { AuthorityAssignmentsPage } from '@/pages/authority/AuthorityAssignmentsPage'
import { AuthorityResolutionsPage } from '@/pages/authority/AuthorityResolutionsPage'
import { AuthorityAnalyticsPage } from '@/pages/authority/AuthorityAnalyticsPage'
import { AuthorityStaffPage } from '@/pages/authority/AuthorityStaffPage'
import { AuthoritySettingsPage } from '@/pages/authority/AuthoritySettingsPage'

export default function App() {
  return (
    <Routes>
      {/* Public & Citizen Portal */}
      <Route element={<CitizenLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/map" element={<CommunityMapPage />} />
        <Route path="/help" element={<HelpSupportPage />} />
        <Route path="/track/:code" element={<ComplaintDetailsPage publicMode />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route
          path="/citizen/dashboard"
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <CitizenDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizen/report"
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <ReportProblemPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizen/complaints"
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <MyComplaintsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizen/complaints/:id"
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <ComplaintDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizen/notifications"
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizen/profile"
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <CitizenProfilePage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Authority Login */}
      <Route path="/authority/login" element={<LoginPage authorityMode />} />

      {/* Authority Portal */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={['field_staff', 'complaint_officer', 'authority_admin']}
            loginPath="/authority/login"
          >
            <AuthorityLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/authority/dashboard" element={<AuthorityDashboardPage />} />
        <Route path="/authority/complaints" element={<AuthorityComplaintsPage />} />
        <Route path="/authority/complaints/:id" element={<AuthorityComplaintDetailPage />} />
        <Route
          path="/authority/ai-review"
          element={
            <ProtectedRoute allowedRoles={['complaint_officer', 'authority_admin']} loginPath="/authority/login">
              <AuthorityAIReviewPage />
            </ProtectedRoute>
          }
        />
        <Route path="/authority/map" element={<AuthorityMapPage />} />
        <Route
          path="/authority/assignments"
          element={
            <ProtectedRoute allowedRoles={['complaint_officer', 'authority_admin']} loginPath="/authority/login">
              <AuthorityAssignmentsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/authority/resolutions" element={<AuthorityResolutionsPage />} />
        <Route path="/authority/notifications" element={<NotificationsPage authorityMode />} />
        <Route
          path="/authority/analytics"
          element={
            <ProtectedRoute allowedRoles={['complaint_officer', 'authority_admin']} loginPath="/authority/login">
              <AuthorityAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/authority/staff"
          element={
            <ProtectedRoute allowedRoles={['authority_admin']} loginPath="/authority/login">
              <AuthorityStaffPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/authority/settings"
          element={
            <ProtectedRoute allowedRoles={['authority_admin']} loginPath="/authority/login">
              <AuthoritySettingsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
