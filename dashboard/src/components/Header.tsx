// src/components/Header.tsx
import React, { useState, useContext } from 'react';
import { 
  Box, 
  Typography, 
  IconButton, 
  Avatar, 
  Menu, 
  MenuItem, 
  Divider, 
  Button, 
  Drawer, 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText, 
  useTheme, 
  useMediaQuery 
} from '@mui/material';
import { AuthContext } from '../context/AuthContext';
import { NavLink } from 'react-router-dom';
import { styled } from '@mui/material/styles';

// Icons
import MenuIcon from '@mui/icons-material/Menu';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AssignmentReturnIcon from '@mui/icons-material/AssignmentReturn';
import HubIcon from '@mui/icons-material/Hub';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import logo from '../assets/logo.png';
import CategoryIcon from '@mui/icons-material/Category';

// Premium custom SVG Logo
const LogoIcon = () => (
  <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '8px' }}>
    <rect width="34" height="34" rx="10" fill="url(#logo-grad)" />
    <path d="M17 8C12.58 8 9 11.58 9 16C9 19.31 11.02 22.14 13.9 23.38L15 21.16C12.92 20.35 11.4 18.35 11.4 16C11.4 12.91 13.91 10.4 17 10.4C20.09 10.4 22.6 12.91 22.6 16C22.6 18.35 21.08 20.35 19 21.16L20.1 23.38C22.98 22.14 25 19.31 25 16C25 11.58 21.42 8 17 8ZM14.6 17.2V14.8H19.4V17.2H14.6Z" fill="white" />
    <defs>
      <linearGradient id="logo-grad" x1="0" y1="0" x2="34" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFF" stopOpacity="0.3" />
        <stop offset="1" stopColor="#FFF" stopOpacity="0.05" />
      </linearGradient>
    </defs>
  </svg>
);

const LogoutIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </svg>
);

// Styled components
const HeaderWrapper = styled(Box)(({ theme }) => ({
  position: 'fixed',
  top: 0,
  left: '240px',
  right: 0,
  zIndex: 1000,
  padding: '20px 24px 12px 24px',
  backgroundColor: 'rgba(245, 245, 245, 0.8)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  [theme.breakpoints.down('md')]: {
    left: 0,
    padding: '16px 16px 8px 16px',
  },
}));

const NavbarContainer = styled(Box)({
  background: 'linear-gradient(135deg, #F44336, #D32F2F)',
  color: '#ffffff',
  borderRadius: '16px',
  height: '76px',
  padding: '0 24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  boxShadow: '0 8px 24px rgba(211, 47, 47, 0.15)',
  position: 'relative',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  '&:hover': {
    transform: 'translateY(-1px)',
    boxShadow: '0 12px 30px rgba(211, 47, 47, 0.22)',
  },
});

const NavLinkStyled = styled(NavLink)({
  color: 'rgba(255, 255, 255, 0.85)',
  textDecoration: 'none',
  padding: '8px 18px',
  borderRadius: '12px',
  fontWeight: 600,
  fontSize: '0.9rem',
  transition: 'all 0.2s ease',
  '&.active': {
    color: '#ffffff',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  '&:hover': {
    color: '#ffffff',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
});

const ProfileButton = styled(Button)({
  color: '#ffffff',
  textTransform: 'none',
  padding: '6px 12px',
  borderRadius: '12px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  transition: 'all 0.2s ease',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
});

const DrawerContent = styled(Box)({
  width: 280,
  height: '100%',
  backgroundColor: '#1E1E2F',
  color: '#ffffff',
  padding: '24px 16px',
});

const DrawerLogoArea = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  marginBottom: '32px',
  paddingLeft: '8px',
});

const DrawerLink = styled(NavLink)({
  display: 'flex',
  alignItems: 'center',
  padding: '12px 16px',
  borderRadius: '10px',
  color: 'rgba(255, 255, 255, 0.7)',
  textDecoration: 'none',
  fontWeight: 500,
  marginBottom: '8px',
  transition: 'all 0.2s ease',
  '& .MuiListItemIcon-root': {
    color: 'rgba(255, 255, 255, 0.7)',
    minWidth: '40px',
  },
  '&.active': {
    color: '#ffffff',
    backgroundColor: '#E53935',
    fontWeight: 600,
    '& .MuiListItemIcon-root': {
      color: '#ffffff',
    },
  },
  '&:hover': {
    color: '#ffffff',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    '& .MuiListItemIcon-root': {
      color: '#ffffff',
    },
  },
});

// Main Navbar Links
const links = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Orders', to: '/orders' },
  { label: 'Menu', to: '/menu-items' },
  { label: 'Customers', to: '/customers' },
  { label: 'Reports', to: '/audit-logs' },
];

// All links for mobile drawer (representing sidebar links)
const sidebarLinks = [
  { label: 'Dashboard', to: '/dashboard', icon: <DashboardIcon /> },
  { label: 'Menu Items', to: '/menu-items', icon: <RestaurantMenuIcon /> },
  { label: 'Categories', to: '/categories', icon: <CategoryIcon /> },
  { label: 'Orders', to: '/orders', icon: <ShoppingCartIcon /> },
  { label: 'Customers', to: '/customers', icon: <PeopleIcon /> },
  { label: 'Payments', to: '/payments', icon: <PaymentIcon /> },
  { label: 'Receipts', to: '/receipts', icon: <ReceiptIcon /> },
  { label: 'Refunds', to: '/refunds', icon: <AssignmentReturnIcon /> },
  { label: 'Webhooks', to: '/webhooks', icon: <HubIcon /> },
  { label: 'Audit Logs', to: '/audit-logs', icon: <ReceiptLongIcon /> },
];

const Header: React.FC = () => {
  const { token, logout, user } = useContext(AuthContext);
  const theme = useTheme();
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  
  const open = Boolean(anchorEl);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  const toggleDrawer = (openState: boolean) => () => {
    setDrawerOpen(openState);
  };

  const displayName = user?.name ?? user?.email ?? (token ? `${token.slice(0, 8)}...` : 'Admin');

  return (
    <HeaderWrapper>
      <NavbarContainer>
        {/* Left Section: Hamburger (Desktop & Mobile) + Logo + Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton 
            color="inherit" 
            onClick={toggleDrawer(true)} 
            sx={{ mr: 1, padding: '8px', display: { xs: 'block', md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
<img src={logo} alt="YumGo logo" className="w-8 h-8 mr-2" />
            <Typography variant="h6" component="div" sx={{ fontWeight: 800, letterSpacing: '-0.5px', display: 'flex', alignItems: 'center' }}>
              YumGo Admin
            </Typography>
          </Box>
        </Box>

        {/* Center Section: Navigation Links (Desktop) */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
          {links.map((link) => (
            <NavLinkStyled key={link.to} to={link.to}>
              {link.label}
            </NavLinkStyled>
          ))}
        </Box>

        {/* Right Section: User Profile Dropdown */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <ProfileButton onClick={handleMenuOpen}>
            <Avatar 
              sx={{ 
                width: 32, 
                height: 32, 
                bgcolor: 'rgba(255,255,255,0.2)', 
                fontWeight: 700, 
                fontSize: '0.85rem',
                border: '2px solid rgba(255,255,255,0.1)' 
              }}
            >
              {displayName.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {displayName.toLowerCase()}
              </Typography>
            </Box>
            <ArrowDropDownIcon sx={{ opacity: 0.8 }} />
          </ProfileButton>

          {/* User Profile Menu Dropdown */}
          <Menu
            anchorEl={anchorEl}
            id="profile-menu"
            open={open}
            onClose={handleMenuClose}
            onClick={handleMenuClose}
            slotProps={{
              paper: {
                elevation: 0,
                sx: {
                  overflow: 'visible',
                  mt: 1.5,
                  width: 220,
                  borderRadius: '14px',
                  padding: '8px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  border: '1px solid rgba(0, 0, 0, 0.06)',
                  '& .MuiMenuItem-root': {
                    borderRadius: '8px',
                    padding: '10px 12px',
                    fontSize: '0.9rem',
                    color: '#333333',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: '#F5F5F5',
                    },
                  },
                },
              }
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111' }}>
                {displayName.toLowerCase()}
              </Typography>
              <Typography variant="caption" sx={{ color: '#666', display: 'block', wordBreak: 'break-all' }}>
                {user?.email ?? 'admin@gmail.com'}
              </Typography>
            </Box>
            
            <Divider sx={{ my: 1 }} />
            
            <MenuItem onClick={handleMenuClose}>
              Profile Settings
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              Activity Log
            </MenuItem>
            
            <Divider sx={{ my: 1 }} />
            
            <Box sx={{ p: 1 }}>
              <Button
                fullWidth
                variant="outlined"
                color="error"
                onClick={handleLogout}
                startIcon={<LogoutIcon />}
                sx={{
                  textTransform: 'none',
                  borderRadius: '10px',
                  fontWeight: 600,
                  borderColor: '#E53935',
                  color: '#E53935',
                  justifyContent: 'center',
                  py: '8px',
                  '&:hover': {
                    borderColor: '#C62828',
                    backgroundColor: 'rgba(229, 57, 53, 0.06)',
                  },
                }}
              >
                Logout
              </Button>
            </Box>
          </Menu>
        </Box>
      </NavbarContainer>

      {/* Responsive Hamburger Drawer (Mobile) */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={toggleDrawer(false)}
        slotProps={{
          paper: {
            sx: {
              border: 'none',
              boxShadow: 'none',
            }
          }
        }}
      >
        <DrawerContent onClick={toggleDrawer(false)} onKeyDown={toggleDrawer(false)}>
          <DrawerLogoArea>
            <LogoIcon />
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>
              YumGo Admin
            </Typography>
          </DrawerLogoArea>
          
          <List sx={{ p: 0 }}>
            {sidebarLinks.map((link) => (
              <ListItem key={link.to} disablePadding>
                <DrawerLink to={link.to}>
                  <ListItemIcon sx={{ minWidth: 0, mr: 2 }}>{link.icon}</ListItemIcon>
                  <ListItemText primary={<Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>{link.label}</Typography>} />
                </DrawerLink>
              </ListItem>
            ))}
          </List>
        </DrawerContent>
      </Drawer>
    </HeaderWrapper>
  );
};

export default Header;


