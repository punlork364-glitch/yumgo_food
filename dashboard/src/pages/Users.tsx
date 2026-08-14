// src/pages/Users.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
  TextField, MenuItem, Select, FormControl, InputLabel,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Pagination, Snackbar, Alert, Avatar, Breadcrumbs, Link, InputAdornment, FormHelperText
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import SearchIcon from '@mui/icons-material/Search';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Checkbox from '@mui/material/Checkbox';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import GroupIcon from '@mui/icons-material/Group';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import SecurityIcon from '@mui/icons-material/Security';
import BadgeIcon from '@mui/icons-material/Badge';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import Menu from '@mui/material/Menu';

import { apiGet, apiPost, apiPut, apiDelete } from '../api/client';

interface UserRecord {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  created_at?: string;
}

interface UserStats {
  total: number;
  active: number;
  inactive: number;
  admins: number;
  staff: number;
}

const defaultStats: UserStats = {
  total: 0,
  active: 0,
  inactive: 0,
  admins: 0,
  staff: 0,
};

const Users: React.FC = () => {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [stats, setStats] = useState<UserStats>(defaultStats);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<UserRecord | null>(null);
  
  // Actions Menu Anchor
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuTargetUser, setMenuTargetUser] = useState<UserRecord | null>(null);

  // Form Field States
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'staff',
    isActive: true
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Snackbar Notification
  const [snack, setSnack] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnack({ open: true, message, severity });
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Fetch stats
      const statsRes = await apiGet('/users/stats');
      if (statsRes && statsRes.data) {
        setStats(statsRes.data);
      }

      // Fetch users
      const usersRes = await apiGet(`/users/?skip=0&limit=100`);
      if (usersRes && usersRes.data) {
        setUsers(usersRes.data);
      }
    } catch (err: any) {
      showSnack(err.message || 'Failed to load users data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users in memory for local responsiveness, matching role & status & search
  const filteredUsers = users.filter(user => {
    const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
    const email = user.email.toLowerCase();
    
    // Custom phone/mock username details generator helper for filtering match
    const username = email.split('@')[0].replace('.', '').toLowerCase();
    const mockInfo = getUserMockInfo(user.email, users.indexOf(user));
    const phone = mockInfo.phone;
    
    const matchesSearch = 
      fullName.includes(searchQuery.toLowerCase()) || 
      email.includes(searchQuery.toLowerCase()) || 
      username.includes(searchQuery.toLowerCase()) ||
      phone.includes(searchQuery);

    const matchesRole = 
      roleFilter === 'all' || 
      user.role.toLowerCase() === roleFilter.toLowerCase();

    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && user.is_active) || 
      (statusFilter === 'inactive' && !user.is_active);

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Calculate stats based on filtered if necessary or database stats
  const displayStats = {
    total: stats.total || users.length,
    active: stats.active || users.filter(u => u.is_active).length,
    inactive: stats.inactive || users.filter(u => !u.is_active).length,
    admins: stats.admins || users.filter(u => u.role.toLowerCase() === 'admin').length,
    staff: stats.staff || users.filter(u => u.role.toLowerCase() === 'staff').length,
  };

  const paginatedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filteredUsers.length / pageSize) || 1;

  // Initial user avatar style helper
  const getAvatarStyles = (name: string) => {
    const initials = name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
      
    const colors = [
      { bg: '#FCE4EC', text: '#E91E63' }, // Pink
      { bg: '#FFE0B2', text: '#FB8C00' }, // Orange
      { bg: '#E3F2FD', text: '#1E88E5' }, // Blue
      { bg: '#F3E5F5', text: '#8E24AA' }, // Purple
      { bg: '#E0F2F1', text: '#00897B' }, // Teal
      { bg: '#E8F5E9', text: '#4CAF50' }, // Green
      { bg: '#FFEBEE', text: '#E53935' }, // Red
    ];
    
    const code = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const color = colors[code % colors.length];
    return { initials, bg: color.bg, color: color.text };
  };

  // User mock metadata helper
  function getUserMockInfo(email: string, index: number) {
  const mockMapping: Record<string, { phone: string; lastLogin: string }> = {
    'john.doe@example.com': { phone: '+855 12 345 678', lastLogin: 'Today, 09:24 AM' },
    'sokun.mony@example.com': { phone: '+855 10 987 654', lastLogin: 'Today, 08:15 AM' },
    'virak.chan@example.com': { phone: '+855 97 456 321', lastLogin: 'Yesterday, 11:30 PM' },
    'pich.theara@example.com': { phone: '+855 12 654 987', lastLogin: '7 days ago' },
    'kanha.kousal@example.com': { phone: '+855 96 111 222', lastLogin: 'Today, 10:02 AM' },
    'lyheang.yin@example.com': { phone: '+855 93 222 333', lastLogin: '2 days ago' },
    'ratha.nget@example.com': { phone: '+855 70 333 444', lastLogin: 'Today, 07:45 AM' },
  };

  if (mockMapping[email]) {
    return mockMapping[email];
  }

  // Generate deterministic mock info for others
  const phonePrefixes = ['12', '10', '97', '96', '93', '70', '15', '88'];
  const prefix = phonePrefixes[index % phonePrefixes.length];
  const body = String(Math.floor(100000 + (index * 7393) % 900000));
  const phone = `+855 ${prefix} ${body.substring(0, 3)} ${body.substring(3)}`;

  const lastLoginOptions = [
    'Today, 11:05 AM',
    'Today, 08:30 AM',
    'Yesterday, 04:15 PM',
    'Yesterday, 09:20 AM',
    '3 days ago',
    '4 days ago',
    '5 days ago'
  ];
  const lastLogin = lastLoginOptions[index % lastLoginOptions.length];

  return { phone, lastLogin };
}

  // Add User Trigger
  const handleOpenAdd = () => {
    setEditTarget(null);
    setForm({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      role: 'staff',
      isActive: true
    });
    setFormErrors({});
    setFormOpen(true);
  };

  // Actions click handlers
  const handleActionClick = (event: React.MouseEvent<HTMLElement>, user: UserRecord) => {
    setAnchorEl(event.currentTarget);
    setMenuTargetUser(user);
  };

  const handleActionClose = () => {
    setAnchorEl(null);
    setMenuTargetUser(null);
  };

  const handleEditClick = () => {
    if (menuTargetUser) {
      setEditTarget(menuTargetUser);
      setForm({
        firstName: menuTargetUser.first_name,
        lastName: menuTargetUser.last_name,
        email: menuTargetUser.email,
        password: '', // blank on edit
        role: menuTargetUser.role,
        isActive: menuTargetUser.is_active
      });
      setFormErrors({});
      setFormOpen(true);
    }
    handleActionClose();
  };

  const handleDeleteClick = async () => {
    if (menuTargetUser) {
      if (window.confirm(`Are you sure you want to delete user ${menuTargetUser.first_name} ${menuTargetUser.last_name}?`)) {
        try {
          await apiDelete(`/users/${menuTargetUser.id}`);
          showSnack('User deleted successfully.');
          fetchUsers();
        } catch (err: any) {
          showSnack(err.message || 'Failed to delete user', 'error');
        }
      }
    }
    handleActionClose();
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!form.firstName.trim()) errors.firstName = 'First Name is required';
    if (!form.lastName.trim()) errors.lastName = 'Last Name is required';
    if (!form.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errors.email = 'Invalid email address';
    }
    
    if (!editTarget && !form.password) {
      errors.password = 'Password is required for new users';
    } else if (!editTarget && form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    
    try {
      if (editTarget) {
        // Update user
        const updatePayload: any = {
          first_name: form.firstName,
          last_name: form.lastName,
          role: form.role,
          is_active: form.isActive
        };
        await apiPut(`/users/${editTarget.id}`, updatePayload);
        showSnack('User details updated successfully.');
      } else {
        // Create user
        const createPayload = {
          email: form.email,
          password: form.password,
          first_name: form.firstName,
          last_name: form.lastName,
          role: form.role
        };
        await apiPost('/users/', createPayload);
        showSnack('New user profile created successfully.');
      }
      setFormOpen(false);
      fetchUsers();
    } catch (err: any) {
      showSnack(err.message || 'An error occurred while saving user', 'error');
    }
  };

  const handleExport = () => {
    try {
      const headers = ['Name', 'Role', 'Email', 'Phone', 'Status', 'Last Login', 'Created'];
      const rows = filteredUsers.map((user, idx) => {
        const mock = getUserMockInfo(user.email, idx);
        return [
          `${user.first_name} ${user.last_name}`,
          user.role,
          user.email,
          mock.phone,
          user.is_active ? 'Active' : 'Inactive',
          mock.lastLogin,
          user.created_at ? new Date(user.created_at).toLocaleDateString() : ''
        ];
      });

      const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "users_export.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showSnack('CSV exported successfully.');
    } catch (e: any) {
      showSnack('Failed to export CSV file', 'error');
    }
  };

  // Selection handlers
  const handleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allIds = paginatedUsers.map(u => u.id);
      setSelectedIds(allIds);
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDeleteConfirm = async () => {
    try {
      await Promise.all(selectedIds.map(id => apiDelete(`/users/${id}`)));
      showSnack(`${selectedIds.length} user${selectedIds.length !== 1 ? 's' : ''} deleted successfully.`);
      setSelectedIds([]);
      fetchUsers();
    } catch (err: any) {
      showSnack(err.message || 'Failed to delete selected users', 'error');
    } finally {
      setBulkDeleteOpen(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' }, bgcolor: '#F9FAFB', minHeight: '100vh' }}>
      
      {/* BREADCRUMBS & HEADER */}
      <Box sx={{ mb: 4 }}>
        <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 1, '& .MuiBreadcrumbs-separator': { fontSize: '0.85rem' } }}>
          <Link underline="hover" color="inherit" href="/dashboard" sx={{ display: 'flex', alignItems: 'center' }}>
            <HomeIcon sx={{ mr: 0.5, fontSize: '1.1rem' }} />
          </Link>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Users
          </Typography>
        </Breadcrumbs>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', fontFamily: 'Inter' }}>
            Users
          </Typography>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={handleOpenAdd}
            sx={{
              bgcolor: '#E53935',
              color: '#fff',
              px: 2.5,
              py: 1,
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: '0 2px 4px rgba(229,57,53,0.2)',
              '&:hover': { bgcolor: '#C62828' }
            }}
          >
            Add User
          </Button>
        </Box>
      </Box>

      {/* KPI STATS CARDS */}
      <Box sx={{ display: 'flex', gap: 2.5, flexWrap: 'wrap', mb: 4 }}>
        {[
          {
            title: "Total Users",
            value: displayStats.total,
            trend: "↗ 12%",
            trendDesc: "from last month",
            trendColor: "#10B981",
            bg: "rgba(239, 68, 68, 0.08)",
            icon: <GroupIcon sx={{ color: '#E53935', fontSize: '1.6rem' }} />
          },
          {
            title: "Active Users",
            value: displayStats.active,
            trend: "↗ 8%",
            trendDesc: "from last month",
            trendColor: "#10B981",
            bg: "rgba(16, 185, 129, 0.08)",
            icon: <PersonIcon sx={{ color: '#10B981', fontSize: '1.6rem' }} />
          },
          {
            title: "Inactive Users",
            value: displayStats.inactive,
            trend: "↘ 25%",
            trendDesc: "from last month",
            trendColor: "#EF4444",
            bg: "rgba(245, 158, 11, 0.08)",
            icon: <LockIcon sx={{ color: '#F59E0B', fontSize: '1.5rem' }} />
          },
          {
            title: "Admins",
            value: displayStats.admins,
            trend: "↗ 0%",
            trendDesc: "from last month",
            trendColor: "#6B7280",
            bg: "rgba(59, 130, 246, 0.08)",
            icon: <SecurityIcon sx={{ color: '#3B82F6', fontSize: '1.6rem' }} />
          },
          {
            title: "Staff",
            value: displayStats.staff,
            trend: "↗ 15%",
            trendDesc: "from last month",
            trendColor: "#10B981",
            bg: "rgba(139, 92, 246, 0.08)",
            icon: <BadgeIcon sx={{ color: '#8B5CF6', fontSize: '1.6rem' }} />
          }
        ].map((card, idx) => (
          <Paper
            key={idx}
            elevation={0}
            sx={{
              flex: '1 1 180px',
              borderRadius: '16px',
              border: '1px solid rgba(0,0,0,0.04)',
              p: 3,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              bgcolor: '#fff',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}
          >
            <Avatar sx={{ bgcolor: card.bg, width: 52, height: 52, borderRadius: '50%' }}>
              {card.icon}
            </Avatar>
            <Box>
              <Typography variant="body2" sx={{ color: '#6B7280', fontWeight: 500, mb: 0.5 }}>
                {card.title}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', mb: 0.5, fontSize: '1.8rem', lineHeight: 1.1 }}>
                {card.value}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                <Typography variant="caption" sx={{ color: card.trendColor, fontWeight: 600 }}>
                  {card.trend}
                </Typography>
                <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
                  {card.trendDesc}
                </Typography>
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>

      {/* FILTERS & SEARCH BAR */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 4,
          borderRadius: '16px',
          border: '1px solid rgba(0,0,0,0.04)',
          bgcolor: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ display: 'flex', gap: 2, flex: '1 1 auto', flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            placeholder="Search users by name, email or phone..."
            size="small"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            sx={{
              minWidth: { xs: '100%', sm: 320 },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                bgcolor: '#FAFAFA'
              }
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#9CA3AF', fontSize: '1.2rem' }} />
                  </InputAdornment>
                ),
              }
            }}
          />
          
          {/* Role Dropdown */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ color: '#374151', fontWeight: 600 }}>Role</Typography>
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <Select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                sx={{ borderRadius: '8px', bgcolor: '#FAFAFA' }}
              >
                <MenuItem value="all">All Roles</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="staff">Staff</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Status Dropdown */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ color: '#374151', fontWeight: 600 }}>Status</Typography>
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                sx={{ borderRadius: '8px', bgcolor: '#FAFAFA' }}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <Button
            variant="contained"
            color="secondary"
            disabled={selectedIds.length === 0}
            onClick={() => setBulkDeleteOpen(true)}
            sx={{
              bgcolor: '#E53935',
              color: '#fff',
              px: 2.5,
              py: 1,
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: '#C62828' },
              mr: 2,
            }}
          >
            Delete Selected ({selectedIds.length})
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExport}
            sx={{
              borderColor: '#E5E7EB',
              color: '#374151',
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              py: 0.8,
              px: 2,
              '&:hover': {
                borderColor: '#D1D5DB',
                bgcolor: '#F9FAFB'
              }
            }}
          >
            Export
          </Button>
          {/* Bulk Delete Confirmation Dialog */}
          <Dialog open={bulkDeleteOpen} onClose={() => setBulkDeleteOpen(false)}>
            <DialogTitle>Delete Selected Users?</DialogTitle>
            <DialogContent>
              Are you sure you want to delete {selectedIds.length} selected user{selectedIds.length !== 1 ? 's' : ''}? This action cannot be undone.
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setBulkDeleteOpen(false)}>Cancel</Button>
              <Button onClick={handleBulkDeleteConfirm} color="error">Delete</Button>
            </DialogActions>
          </Dialog>
      </Paper>

      {/* USERS DATA TABLE */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: '1px solid rgba(0, 0, 0, 0.05)',
          borderRadius: '16px',
          overflow: 'hidden',
          bgcolor: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.01)'
        }}
      >
        <Table>
          <TableHead sx={{ bgcolor: '#FAFAFA' }}>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selectedIds.length > 0 && selectedIds.length < paginatedUsers.length}
                  checked={paginatedUsers.length > 0 && selectedIds.length === paginatedUsers.length}
                  onChange={handleSelectAll}
                  inputProps={{ 'aria-label': 'select all users' }}
                />
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#374151', py: 2 }}>User</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#374151', py: 2 }}>Role</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#374151', py: 2 }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#374151', py: 2 }}>Phone</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#374151', py: 2 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#374151', py: 2 }}>Last Login</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#374151', py: 2 }}>Created</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, color: '#374151', py: 2 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 8, color: '#9CA3AF' }}>
                  Loading users...
                </TableCell>
              </TableRow>
            ) : paginatedUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 8, color: '#9CA3AF' }}>
                  No user records match the search filter criteria.
                </TableCell>
              </TableRow>
            ) : (
              paginatedUsers.map((user, idx) => {
                const name = `${user.first_name} ${user.last_name}`;
                const avatar = getAvatarStyles(name);
                const mock = getUserMockInfo(user.email, users.indexOf(user));
                const username = user.email.split('@')[0].replace('.', '').toLowerCase();
                
                return (
                  <TableRow key={user.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    {/* User profile with custom avatar & username */}
                    <TableCell padding="checkbox">
                <Checkbox
                  checked={selectedIds.includes(user.id)}
                  onChange={() => handleSelect(user.id)}
                  inputProps={{ 'aria-label': `select user ${user.id}` }}
                />
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: avatar.bg, color: avatar.color, fontWeight: 700, fontSize: '0.85rem' }}>
                    {avatar.initials}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#111827' }}>
                      {name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6B7280', display: 'block', mt: 0.25 }}>
                      @{username}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>

                    {/* Role Chip */}
                    <TableCell>
                      <Chip
                        label={user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          bgcolor: user.role.toLowerCase() === 'admin' ? '#FEE2E2' : user.role.toLowerCase() === 'staff' ? '#FEF3C7' : '#F3F4F6',
                          color: user.role.toLowerCase() === 'admin' ? '#EF4444' : user.role.toLowerCase() === 'staff' ? '#D97706' : '#374151',
                          borderRadius: '6px',
                          border: 'none',
                        }}
                      />
                    </TableCell>

                    {/* Email */}
                    <TableCell sx={{ color: '#4B5563', fontSize: '0.85rem' }}>{user.email}</TableCell>

                    {/* Phone */}
                    <TableCell sx={{ color: '#4B5563', fontSize: '0.85rem' }}>{mock.phone}</TableCell>

                    {/* Status Badge */}
                    <TableCell>
                      <Chip
                        icon={<Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: user.is_active ? '#10B981' : '#EF4444', mr: 0.5 }} />}
                        label={user.is_active ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          bgcolor: user.is_active ? '#D1FAE5' : '#FEE2E2',
                          color: user.is_active ? '#059669' : '#EF4444',
                          borderRadius: '6px',
                          border: 'none',
                          px: 0.5,
                          '& .MuiChip-icon': {
                            ml: 0.5,
                          }
                        }}
                      />
                    </TableCell>

                    {/* Last Login */}
                    <TableCell sx={{ color: '#4B5563', fontSize: '0.85rem' }}>{mock.lastLogin}</TableCell>

                    {/* Created */}
                    <TableCell sx={{ color: '#6B7280', fontSize: '0.85rem' }}>
                      {user.created_at ? new Date(user.created_at).toISOString().split('T')[0] : 'N/A'}
                    </TableCell>

                    {/* Actions Menu */}
                    <TableCell align="right">
                      <IconButton size="small" onClick={(e) => handleActionClick(e, user)}>
                        <MoreVertIcon fontSize="small" sx={{ color: '#9CA3AF' }} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* PAGINATION & DISPLAY TEXT */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="body2" sx={{ color: '#6B7280', fontWeight: 500 }}>
          Showing {filteredUsers.length === 0 ? 0 : (page - 1) * pageSize + 1} to {Math.min(page * pageSize, filteredUsers.length)} of {filteredUsers.length} users
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(e, val) => setPage(val)}
            shape="rounded"
            color="primary"
            sx={{
              '& .MuiPaginationItem-root': {
                borderRadius: '8px',
                border: '1px solid rgba(0,0,0,0.08)',
                bgcolor: '#fff',
                color: '#374151',
              },
              '& .MuiPaginationItem-root.Mui-selected': {
                bgcolor: '#fff',
                color: '#E53935',
                borderColor: '#E53935',
                fontWeight: 700,
                '&:hover': {
                  bgcolor: '#FFF5F5',
                }
              }
            }}
          />
          
          <FormControl size="small" sx={{ minWidth: 110 }}>
            <Select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              sx={{ borderRadius: '8px', height: 36, fontSize: '0.85rem', bgcolor: '#fff' }}
            >
              <MenuItem value={7}>7 / page</MenuItem>
              <MenuItem value={10}>10 / page</MenuItem>
              <MenuItem value={20}>20 / page</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* ACTIONS CONTEXT MENU */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleActionClose}
        slotProps={{ paper: { sx: { minWidth: 120, borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' } } }}
      >
        <MenuItem onClick={handleEditClick} sx={{ gap: 1.5, fontSize: '0.85rem', py: 1 }}>
          <EditIcon fontSize="small" sx={{ color: '#3B82F6' }} />
          Edit Profile
        </MenuItem>
        <MenuItem onClick={handleDeleteClick} sx={{ gap: 1.5, fontSize: '0.85rem', py: 1, color: '#EF4444' }}>
          <DeleteIcon fontSize="small" sx={{ color: '#EF4444' }} />
          Delete User
        </MenuItem>
      </Menu>

      {/* ADD/EDIT DIALOG */}
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px', p: 1 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          {editTarget ? 'Edit User Details' : 'Add New User'}
        </DialogTitle>
        
        <DialogContent dividers sx={{ py: 2.5 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="First Name"
                fullWidth
                size="small"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                error={!!formErrors.firstName}
                helperText={formErrors.firstName}
              />
              <TextField
                label="Last Name"
                fullWidth
                size="small"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                error={!!formErrors.lastName}
                helperText={formErrors.lastName}
              />
            </Box>

            <TextField
              label="Email Address"
              fullWidth
              size="small"
              disabled={!!editTarget}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={!!formErrors.email}
              helperText={formErrors.email || (editTarget ? "Email cannot be updated after creation." : "")}
            />

            {!editTarget && (
              <TextField
                label="Password"
                type="password"
                fullWidth
                size="small"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                error={!!formErrors.password}
                helperText={formErrors.password}
              />
            )}

            <FormControl fullWidth size="small">
              <InputLabel>Role</InputLabel>
              <Select
                label="Role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="staff">Staff</MenuItem>
                <MenuItem value="customer">Customer</MenuItem>
              </Select>
            </FormControl>

            {editTarget && (
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={form.isActive ? 'active' : 'inactive'}
                  onChange={(e) => setForm({ ...form, isActive: e.target.value === 'active' })}
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setFormOpen(false)}
            sx={{ textTransform: 'none', color: '#6B7280', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            sx={{
              bgcolor: '#111827',
              color: '#fff',
              textTransform: 'none',
              fontWeight: 600,
              px: 3,
              borderRadius: '8px',
              '&:hover': { bgcolor: '#1F2937' }
            }}
          >
            Save User
          </Button>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR FEEDBACK */}
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snack.severity}
          onClose={() => setSnack({ ...snack, open: false })}
          sx={{ borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
      
    </Box>
  );
};

export default Users;
