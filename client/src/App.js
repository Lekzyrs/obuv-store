import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import GuestProductsPage from './pages/GuestProductsPage';
import ClientProductsPage from './pages/ClientProductsPage';
import ManagerOrdersPage from './pages/ManagerOrdersPage';
import ManagerProductsPage from './pages/ManagerProductsPage';
import AdminProductPage from './pages/AdminProductPage';
import ProductFormPage from './pages/ProductFormPage';
import LoadingSpinner from './components/common/LoadingSpinner';
import AdminOrdersPage from './pages/AdminOrdersPage';
import OrderFormPage from './pages/OrderFormPage';
import './styles/global.css';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/guest/products" />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/guest/products" element={<GuestProductsPage />} />

      <Route
        path="/client/products"
        element={
          <ProtectedRoute
            allowedRoles={[
              'Авторизированный клиент',
              'Менеджер',
              'Администратор',
            ]}
          >
            <ClientProductsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/manager/products"
        element={
          <ProtectedRoute allowedRoles={['Менеджер', 'Администратор']}>
            <ManagerProductsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/manager/orders"
        element={
          <ProtectedRoute allowedRoles={['Менеджер', 'Администратор']}>
            <ManagerOrdersPage />
          </ProtectedRoute>
        }
      />

      {/* Маршруты для администратора */}
      <Route
        path="/admin/products"
        element={
          <ProtectedRoute allowedRoles={['Администратор']}>
            <AdminProductPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/orders"
        element={
          <ProtectedRoute allowedRoles={['Администратор']}>
            <AdminOrdersPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/orders/new"
        element={
          <ProtectedRoute allowedRoles={['Администратор']}>
            <OrderFormPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/orders/edit/:id"
        element={
          <ProtectedRoute allowedRoles={['Администратор']}>
            <OrderFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/products"
        element={
          <ProtectedRoute allowedRoles={['Администратор']}>
            <AdminProductPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/products/new"
        element={
          <ProtectedRoute allowedRoles={['Администратор']}>
            <ProductFormPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/products/edit/:id"
        element={
          <ProtectedRoute allowedRoles={['Администратор']}>
            <ProductFormPage />
          </ProtectedRoute>
        }
      />

      <Route path="/" element={<Navigate to="/login" />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
