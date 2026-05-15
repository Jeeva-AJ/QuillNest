import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import useAuthStore from './store/authStore';
import useNotificationStore from './store/notificationStore';
import { connectSocket, getSocket } from './lib/socket';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import LandingPage from './pages/LandingPage';

// Layout
import AppLayout from './components/layout/AppLayout';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ProjectCreate from './pages/admin/ProjectCreate';
import ProjectDetail from './pages/admin/ProjectDetail';

// Author Pages
import AuthorDashboard from './pages/author/AuthorDashboard';
import WritingWorkspace from './pages/author/WritingWorkspace';

// Editor Pages
import EditorDashboard from './pages/editor/EditorDashboard';
import ReviewWorkspace from './pages/editor/ReviewWorkspace';

// Shared Pages
import DiscussionRoom from './pages/shared/DiscussionRoom';
import NotificationPage from './pages/shared/NotificationPage';
import ProfilePage from './pages/shared/ProfilePage';
import SettingsPage from './pages/shared/SettingsPage';


// Protected Route
const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/" replace />;
  if (roles && !roles.includes(user.role)) {
    console.warn("User role not authorized:", user.role, "required:", roles);
    return <Navigate to="/" replace />;
  }
  return children;
};

// Role-based dashboard redirect
const DashboardRedirect = () => {
  const { user } = useAuthStore();
  console.log("DashboardRedirect: user is", user?.role);
  
  if (!user) return <Navigate to="/" replace />;
  
  switch (user.role) {
    case 'Admin': return <Navigate to="/admin/dashboard" replace />;
    case 'Author': return <Navigate to="/author/dashboard" replace />;
    case 'Editor': return <Navigate to="/editor/dashboard" replace />;
    default:
      console.warn("Unknown user role:", user.role);
      return <LandingPage />;
  }
};

export default function App() {
  const { user } = useAuthStore();
  const { fetchNotifications, addNotification } = useNotificationStore();
  console.log("App Rendering: user is", user?.name);

  useEffect(() => {
    if (user && user._id) {
      console.log("App Effect: Connecting socket and fetching notifications");
      connectSocket(user._id);
      fetchNotifications();

      const socket = getSocket();
      socket.on('notification', (notification) => {
        addNotification(notification);
      });

      return () => {
        socket.off('notification');
      };
    }
  }, [user]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#ffffff',
            color: '#0F172A',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            fontSize: '14px',
            fontWeight: '500',
          },
          success: { iconTheme: { primary: '#16A34A', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#DC2626', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/" element={user ? <DashboardRedirect /> : <LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin Routes */}
        <Route element={<ProtectedRoute roles={['Admin']}><AppLayout /></ProtectedRoute>}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/projects/new" element={<ProjectCreate />} />
          <Route path="/admin/projects/:id" element={<ProjectDetail />} />
          <Route path="/admin/discussion/:projectId" element={<DiscussionRoom />} />
          <Route path="/admin/profile" element={<ProfilePage />} />
          <Route path="/admin/settings" element={<SettingsPage />} />
          <Route path="/admin/notifications" element={<NotificationPage />} />
        </Route>

        {/* Author Routes */}
        <Route element={<ProtectedRoute roles={['Author']}><AppLayout /></ProtectedRoute>}>
          <Route path="/author/dashboard" element={<AuthorDashboard />} />
          <Route path="/author/workspace/:id" element={<WritingWorkspace />} />
          <Route path="/author/profile" element={<ProfilePage />} />
          <Route path="/author/settings" element={<SettingsPage />} />
          <Route path="/author/notifications" element={<NotificationPage />} />
          <Route path="/author/discussion/:projectId" element={<DiscussionRoom />} />
        </Route>

        {/* Editor Routes */}
        <Route element={<ProtectedRoute roles={['Editor']}><AppLayout /></ProtectedRoute>}>
          <Route path="/editor/dashboard" element={<EditorDashboard />} />
          <Route path="/editor/review/:id" element={<ReviewWorkspace />} />
          <Route path="/editor/profile" element={<ProfilePage />} />
          <Route path="/editor/settings" element={<SettingsPage />} />
          <Route path="/editor/notifications" element={<NotificationPage />} />
          <Route path="/editor/discussion/:projectId" element={<DiscussionRoom />} />
        </Route>

        {/* Shared Routes */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/discussion/:projectId" element={<DiscussionRoom />} />
          <Route path="/notifications" element={<NotificationPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

