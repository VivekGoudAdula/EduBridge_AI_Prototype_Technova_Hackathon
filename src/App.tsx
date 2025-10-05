import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { OfflineProvider } from './contexts/OfflineContext';
import { ConnectionStatus } from './components/ConnectionStatus';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { LiveTranslate } from './pages/LiveTranslate';
import { RecordLecture } from './pages/RecordLecture';
import LectureViewer from './pages/LectureViewer';
import { SimplifyTool } from './pages/SimplifyTool';
import { Settings } from './pages/Settings';
// import LectureDashboard from './pages/LectureDashboard';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  console.log('ProtectedRoute - Auth state:', { user, loading });

  if (loading) {
    console.log('ProtectedRoute - Loading auth state, showing loading indicator');
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    console.log('ProtectedRoute - No user found, redirecting to login');
    return <Navigate to="/" replace state={{ from: window.location.pathname }} />;
  }

  console.log('ProtectedRoute - User authenticated, rendering children');
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/live-translate"
        element={
          <ProtectedRoute>
            <LiveTranslate />
          </ProtectedRoute>
        }
      />
      <Route
        path="/record"
        element={
          <ProtectedRoute>
            <RecordLecture />
          </ProtectedRoute>
        }
      />
      <Route
        path="/lecture/:id"
        element={
          <ProtectedRoute>
            <LectureViewer />
          </ProtectedRoute>
        }
      />
      <Route
        path="/lecture/:id/translate"
        element={
          <ProtectedRoute>
            <LectureViewer translateMode={true} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/simplify"
        element={
          <ProtectedRoute>
            <SimplifyTool />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/lectures"
        element={
          <ProtectedRoute>
            <LectureDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <OfflineProvider>
          <ConnectionStatus />
          <AppRoutes />
        </OfflineProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
