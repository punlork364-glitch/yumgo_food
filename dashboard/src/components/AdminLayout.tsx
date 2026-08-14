import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar, { NavItem } from './Sidebar';
import DashboardIcon from '@mui/icons-material/Dashboard';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import CategoryIcon from '@mui/icons-material/Category';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AssignmentReturnIcon from '@mui/icons-material/AssignmentReturn';
import HubIcon from '@mui/icons-material/Hub';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PersonIcon from '@mui/icons-material/Person';


const AdminLayout: React.FC = () => {
  const navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Menu Items', path: '/menu-items', icon: <RestaurantMenuIcon /> },
    { label: 'Categories', path: '/categories', icon: <CategoryIcon /> },
    { label: 'Orders', path: '/orders', icon: <ShoppingCartIcon /> },
    { label: 'Customers', path: '/customers', icon: <PeopleIcon /> },
    { label: 'Payments', path: '/payments', icon: <PaymentIcon /> },
    { label: 'Receipts', path: '/receipts', icon: <ReceiptIcon /> },
    { label: 'Refunds', path: '/refunds', icon: <AssignmentReturnIcon /> },
    { label: 'Webhooks', path: '/webhooks', icon: <HubIcon /> },
    { label: 'Audit Logs', path: '/audit-logs', icon: <ReceiptLongIcon /> },
      { label: 'Users', path: '/users', icon: <PersonIcon /> },
];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F5F5F5' }}>
      <Sidebar items={navItems} />
      <div style={{ flex: 1 }}>
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
