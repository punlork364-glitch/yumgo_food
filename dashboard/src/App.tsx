import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './theme';
import AdminLayout from './components/AdminLayout';
import Dashboard from './pages/Dashboard';
import MenuItems from './pages/MenuItems';
import CategoriesList from './pages/CategoriesList';
import Orders from './pages/Orders';
import Customers from './pages/Customers';
import Payments from './pages/Payments';
import Receipts from './pages/Receipts';
import Refunds from './pages/Refunds';
import Webhooks from './pages/Webhooks';
import AuditLogs from './pages/AuditLogs';
import Users from './pages/Users';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import './styles/global.css';

const App: React.FC = () => {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<AdminLayout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="menu-items" element={<MenuItems />} />
                <Route path="categories" element={<CategoriesList />} />
                <Route path="tickets" element={<Navigate to="/dashboard" replace />} />
                <Route path="orders" element={<Orders />} />
                <Route path="customers" element={<Customers />} />
                <Route path="payments" element={<Payments />} />
                <Route path="receipts" element={<Receipts />} />
                <Route path="refunds" element={<Refunds />} />
                <Route path="webhooks" element={<Webhooks />} />
                <Route path="audit-logs" element={<AuditLogs />} />
                <Route path="users" element={<Users />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Route>
          </Routes>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
