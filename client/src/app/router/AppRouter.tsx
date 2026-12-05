
import { lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom';
import {
  Box,
  CircularProgress,
} from '@mui/material';

import AppLayout from '../../components/layout/AppLayout';

import { AuthProvider } from '../../features/auth/context/AuthProvider';
import { useAuth } from '../../features/auth/context/useAuth';

const LoginPage = lazy(
  () => import('../../features/auth/pages/LoginPage')
);

const RegisterPage = lazy(
  () => import('../../features/auth/pages/RegisterPage')
);

const AdminDashboardPage = lazy(
  () => import('../../features/dashboard/pages/AdminDashboardPage')
);

const EmployeeDashboardPage = lazy(
  () => import('../../features/dashboard/pages/EmployeeDashboardPage')
);

const AssetsPage = lazy(
  () => import('../../features/assets/pages/AssetsPage')
);

const EmployeesPage = lazy(
  () => import('../../features/employees/pages/EmployeesPage')
);

const CategoriesPage = lazy(
  () => import('../../features/categories/pages/CategoriesPage')
);

const AssignmentsPage = lazy(
  () => import('../../features/assignments/pages/AssignmentsPage')
);

const MaintenancePage = lazy(
  () => import('../../features/maintenance/pages/MaintenancePage')
);

const ReportsPage = lazy(
  () => import('../../features/reports/pages/ReportsPage')
);

function PageLoader() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <CircularProgress />
    </Box>
  );
}

function getHomePath(role?: string) {
  if (role === 'Admin') return '/dashboard';
  if (role === 'Employee') return '/employee-dashboard';
  return '/login';
}

// Admin-only routes
function AdminProtectedRoute() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'Admin') {
    return (
      <Navigate
        to={getHomePath(user?.role)}
        replace
      />
    );
  }

  return <Outlet />;
}

// Employee-only routes
function EmployeeProtectedRoute() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'Employee') {
    return (
      <Navigate
        to={getHomePath(user?.role)}
        replace
      />
    );
  }

  return <Outlet />;
}

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  const homePath = isAuthenticated
    ? getHomePath(user?.role)
    : '/login';

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={
            isAuthenticated && user?.role ? (
              <Navigate to={homePath} replace />
            ) : (
              <LoginPage />
            )
          }
        />

        {/* Registration */}
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin area */}
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route
              path="/dashboard"
              element={<AdminDashboardPage />}
            />
            <Route path="/assets" element={<AssetsPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/assignments" element={<AssignmentsPage />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Route>
        </Route>

        {/* Employee area */}
        <Route element={<EmployeeProtectedRoute />}>
          <Route
            path="/employee-dashboard"
            element={<EmployeeDashboardPage />}
          />
        </Route>

        {/* Default route */}
        <Route
          path="/"
          element={<Navigate to={homePath} replace />}
        />

        {/* Unknown route */}
        <Route
          path="*"
          element={<Navigate to={homePath} replace />}
        />
      </Routes>
    </Suspense>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
