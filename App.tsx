import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LoginScreen } from './components/LoginScreen';
import { ProjectsScreen } from './components/ProjectsScreen';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ProjectDetailsScreen } from './components/ProjectDetailsScreen';
import { CreateDemandScreen } from './components/CreateDemandScreen';
import { PlanningScreen } from './components/PlanningScreen';
import { RequirementDispatcher } from './components/RequirementDispatcher';
import { DocumentationScreen } from './components/DocumentationScreen';
import { CreateDocumentation } from './components/CreateDocumentation';
import { DocumentationDetailsScreen } from './components/DocumentationDetailsScreen';
// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login page while saving the current location they were trying to go to
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

// Main App Routes
const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/projects" replace /> : <LoginScreen />}
      />
      <Route
        path="/projects"
        element={
          <ProtectedRoute>
            <ProjectsScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documentation"
        element={
          <ProtectedRoute>
            <DocumentationScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documentation/new"
        element={
          <ProtectedRoute>
            <CreateDocumentation />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documentation/:id"
        element={
          <ProtectedRoute>
            <DocumentationDetailsScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/project/:id"
        element={
          <ProtectedRoute>
            <ProjectDetailsScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/project/:id/new-demand"
        element={
          <ProtectedRoute>
            <CreateDemandScreen />
          </ProtectedRoute>
        }
      />
      {/* Route for Requirement Details (Dispatches to Planning or Execution based on status) */}
      <Route
        path="/project/:projectId/requirement/:requirementId"
        element={
          <ProtectedRoute>
            <RequirementDispatcher />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/projects" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <div className="antialiased text-slate-200 bg-slate-950 min-h-screen font-sans">
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
};

export default App;