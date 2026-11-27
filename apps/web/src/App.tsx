import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VotexWebProvider, useVotexWeb } from './services/VotexWebContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminElectionsPage } from './pages/admin/AdminElectionsPage';
import { AdminVotersPage } from './pages/admin/AdminVotersPage';
import { AdminMonitoringPage } from './pages/admin/AdminMonitoringPage';
import { AdminTallyPage } from './pages/admin/AdminTallyPage';
import { AdminAuditPage } from './pages/admin/AdminAuditPage';
import { ObserverDashboardPage } from './pages/observer/ObserverDashboardPage';
import { ObserverExplorerPage } from './pages/observer/ObserverExplorerPage';
import { ObserverAuditPage } from './pages/observer/ObserverAuditPage';
import { ObserverResultsPage } from './pages/observer/ObserverResultsPage';

const ProtectedRoute: React.FC<{
  allowedRole: 'admin' | 'observer';
  children: React.ReactNode;
}> = ({ allowedRole, children }) => {
  const { session } = useVotexWeb();
  if (!session.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (session.role !== allowedRole) {
    return (
      <Navigate to={session.role === 'admin' ? '/admin' : '/observer'} replace />
    );
  }
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { session } = useVotexWeb();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="elections" element={<AdminElectionsPage />} />
        <Route path="voters" element={<AdminVotersPage />} />
        <Route path="monitoring" element={<AdminMonitoringPage />} />
        <Route path="tally" element={<AdminTallyPage />} />
        <Route path="audit" element={<AdminAuditPage />} />
      </Route>

      <Route
        path="/observer"
        element={
          <ProtectedRoute allowedRole="observer">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ObserverDashboardPage />} />
        <Route path="explorer" element={<ObserverExplorerPage />} />
        <Route path="audit" element={<ObserverAuditPage />} />
        <Route path="results" element={<ObserverResultsPage />} />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={
              session.isAuthenticated
                ? session.role === 'admin'
                  ? '/admin'
                  : '/observer'
                : '/login'
            }
            replace
          />
        }
      />
    </Routes>
  );
};

export function App() {
  return (
    <VotexWebProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </VotexWebProvider>
  );
}

export default App;
