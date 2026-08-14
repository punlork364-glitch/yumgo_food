import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme, useMediaQuery } from '@mui/material';

export interface NavItem {
  label: string;
  path: string;
  icon?: React.ReactNode;
}

interface SidebarProps {
  items: NavItem[];
}

const Sidebar: React.FC<SidebarProps> = ({ items }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  if (isMobile) {
    return null;
  }

  return (
    <aside className="sidebar" style={{
      backgroundColor: 'var(--bg-sidebar)',
      color: '#fff',
      width: '240px',
      minHeight: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      padding: '24px 0',
      zIndex: 1100,
    }}>
      <nav>
        {items.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''}`
            }
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              padding: '12px 24px',
              color: isActive ? 'var(--color-primary)' : '#fff',
              textDecoration: 'none',
              fontWeight: isActive ? '600' : '400',
            })}
          >
            {item.icon && <span style={{ marginRight: '12px' }}>{item.icon}</span>}
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
