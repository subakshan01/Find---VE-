import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// ── Eager-loaded (tiny, needed immediately) ────────────────────────────────────
import ProtectedRoute from './components/ProtectedRoute';
import ClientLayout from './components/layouts/ClientLayout';
import EditorLayout from './components/layouts/EditorLayout';
import ErrorBoundary from './components/ErrorBoundary';
import Loader from './components/Loader';

// ── Lazy-loaded pages (code split — loaded only when visited) ─────────────────
const Home           = lazy(() => import('./pages/Home'));
const Login          = lazy(() => import('./pages/auth/Login'));
const Register       = lazy(() => import('./pages/auth/Register'));
const VerifyOTP      = lazy(() => import('./pages/auth/VerifyOTP'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword  = lazy(() => import('./pages/auth/ResetPassword'));

const BrowseJobs     = lazy(() => import('./pages/public/BrowseJobs'));
const BrowseEditors  = lazy(() => import('./pages/public/BrowseEditors'));
const EditorProfile  = lazy(() => import('./pages/public/EditorProfile'));
const Contact        = lazy(() => import('./pages/public/Contact'));
const Blog           = lazy(() => import('./pages/public/Blog'));
const Pricing        = lazy(() => import('./pages/public/Pricing'));
const Help           = lazy(() => import('./pages/public/Help'));
const Terms          = lazy(() => import('./pages/public/Terms'));
const Privacy        = lazy(() => import('./pages/public/Privacy'));
const Cookie         = lazy(() => import('./pages/public/Cookie'));
const PostJobRedirect = lazy(() => import('./pages/public/PostJobRedirect'));
const NotFound       = lazy(() => import('./pages/public/NotFound'));

const ClientDashboard   = lazy(() => import('./pages/client/ClientDashboard'));
const ClientJobs        = lazy(() => import('./pages/client/ClientJobs'));
const PostJob           = lazy(() => import('./pages/client/PostJob'));
const JobApplications   = lazy(() => import('./pages/client/JobApplications'));

const EditorDashboard   = lazy(() => import('./pages/editor/EditorDashboard'));
const EditorProfileEdit = lazy(() => import('./pages/editor/Profile'));

const ProjectChat    = lazy(() => import('./pages/shared/ProjectChat'));
const Settings       = lazy(() => import('./pages/shared/Settings'));
const Messages       = lazy(() => import('./pages/shared/Messages'));
const ComingSoon     = lazy(() => import('./pages/shared/ComingSoon'));

// ── Page-level loading fallback ────────────────────────────────────────────────
const PageLoader = () => <Loader fullScreen text="Loading..." />;

function App() {
  return (
    <Router>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--surface)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
            fontSize: '0.85rem',
            fontWeight: '500',
            borderRadius: '0.75rem',
            boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.2)',
            backdropFilter: 'blur(8px)',
          },
        }}
      />
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public */}
          <Route path="/"          element={<Home />} />
          <Route path="/contact"   element={<Contact />} />
          <Route path="/jobs"      element={<BrowseJobs />} />
          <Route path="/editors"   element={<BrowseEditors />} />
          <Route path="/editors/:id" element={<EditorProfile />} />
          <Route path="/blog"      element={<Blog />} />
          <Route path="/pricing"   element={<Pricing />} />
          <Route path="/help"      element={<Help />} />
          <Route path="/terms"     element={<Terms />} />
          <Route path="/privacy"   element={<Privacy />} />
          <Route path="/cookie"    element={<Cookie />} />
          <Route path="/post-job"  element={<PostJobRedirect />} />

          {/* Auth */}
          <Route path="/login"          element={<Login />} />
          <Route path="/register"       element={<Register />} />
          <Route path="/verify-otp"     element={<VerifyOTP />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Client — protected */}
          <Route element={<ProtectedRoute role="client" />}>
            <Route element={<ClientLayout />}>
              <Route path="/client/dashboard"              element={<ClientDashboard />} />
              <Route path="/client/post-job"               element={<PostJob />} />
              <Route path="/client/jobs"                   element={<ClientJobs />} />
              <Route path="/client/jobs/:id/applications"  element={<JobApplications />} />
              <Route path="/client/project/:id"            element={<ProjectChat />} />
              <Route path="/client/messages"               element={<Messages />} />
              <Route path="/client/settings"               element={<Settings />} />
            </Route>
          </Route>

          {/* Editor — protected */}
          <Route element={<ProtectedRoute role="editor" />}>
            <Route element={<EditorLayout />}>
              <Route path="/editor/dashboard"  element={<EditorDashboard />} />
              <Route path="/editor/profile"    element={<EditorProfileEdit />} />
              <Route path="/editor/projects"   element={<EditorDashboard />} />
              <Route path="/editor/messages"   element={<Messages />} />
              <Route path="/editor/settings"   element={<Settings />} />
              <Route path="/editor/project/:id" element={<ProjectChat />} />
            </Route>
          </Route>
            {/* Catch-all 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
