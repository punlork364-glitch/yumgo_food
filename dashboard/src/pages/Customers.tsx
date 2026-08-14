// src/pages/Customers.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
  TextField, MenuItem, Select, FormControl, InputLabel, Grid, Card,
  CardContent, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Pagination, Snackbar, Alert, Avatar
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive';
  joinedDate: string;
  totalOrders: number;
  totalSpent: number;
}

// No initial mock customers; data will be loaded dynamically or remain empty.
const initialCustomers: CustomerRecord[] = [];

const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerRecord[]>(initialCustomers);
  const [filtered, setFiltered] = useState<CustomerRecord[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ query: '', status: '' });

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);

  // Form states
  const [form, setForm] = useState({
    name: '', email: '', phone: '', status: 'Active' as 'Active' | 'Inactive'
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    let result = customers;
    if (appliedFilters.query) {
      const q = appliedFilters.query.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q));
    }
    if (appliedFilters.status) {
      result = result.filter(c => c.status === appliedFilters.status);
    }
    setFiltered(result);
    setPage(1);
  }, [customers, appliedFilters]);

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnack({ open: true, message, severity });
  };

  const handleSearch = () => {
    setAppliedFilters({ query: searchQuery, status: statusFilter });
  };

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('');
    setAppliedFilters({ query: '', status: '' });
  };

  const handleOpenAdd = () => {
    setSelectedCustomer(null);
    setForm({ name: '', email: '', phone: '', status: 'Active' });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const handleOpenEdit = (cust: CustomerRecord) => {
    setSelectedCustomer(cust);
    setForm({ name: cust.name, email: cust.email, phone: cust.phone, status: cust.status });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const handleOpenView = (cust: CustomerRecord) => {
    setSelectedCustomer(cust);
    setViewModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(`Are you sure you want to delete customer ${id}?`)) {
      setCustomers(prev => prev.filter(c => c.id !== id));
      showSnack(`Customer ${id} deleted successfully.`);
    }
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    if (!form.phone.trim()) errors.phone = 'Phone number is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    if (selectedCustomer) {
      setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? { ...c, ...form } : c));
      showSnack('Customer details updated successfully.');
    } else {
      const newCust: CustomerRecord = {
        id: `CUST-00${customers.length + 1}`,
        ...form,
        joinedDate: new Date().toISOString().split('T')[0],
        totalOrders: 0,
        totalSpent: 0
      };
      setCustomers(prev => [...prev, newCust]);
      showSnack('New customer profile created successfully.');
    }
    setFormModalOpen(false);
  };

  // Stats calculation
  const totalSpent = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const activeCount = customers.filter(c => c.status === 'Active').length;
  const avgSpent = totalSpent / (customers.length || 1);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } }}>
      {/* HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', fontFamily: 'Inter' }}>
            Customers Directory
          </Typography>
          <Typography variant="body2" sx={{ color: '#6B7280', mt: 0.5 }}>
            Manage diner contact databases, monitor loyalty stats, and spent summary logs.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={handleOpenAdd}
          sx={{
            bgcolor: '#E53935',
            color: '#fff',
            px: 3,
            py: 1.2,
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: '#C62828' }
          }}
        >
          Add Customer
        </Button>
      </Box>

      {/* STATS CARDS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { title: "Total Diners", value: customers.length, desc: "Total profiles registered", icon: <PeopleIcon sx={{ color: '#2563EB' }} />, bg: '#EFF6FF' },
          { title: "Active Accounts", value: activeCount, desc: "Diners actively buying", icon: <PeopleIcon sx={{ color: '#059669' }} />, bg: '#D1FAE5' },
          { title: "Loyalty Volume", value: `$${totalSpent.toFixed(2)}`, desc: "Gross spending aggregate", icon: <PeopleIcon sx={{ color: '#7C3AED' }} />, bg: '#F3E8FF' },
          { title: "Average Ticket LTV", value: `$${avgSpent.toFixed(2)}`, desc: "Per customer average spent", icon: <PeopleIcon sx={{ color: '#EA580C' }} />, bg: '#FFEDD5' }
        ].map((item, i) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
            <Card elevation={0} sx={{ borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3, gap: 2 }}>
                <Avatar sx={{ bgcolor: item.bg, width: 56, height: 56, borderRadius: '12px' }}>
                  {item.icon}
                </Avatar>
                <Box>
                  <Typography variant="body2" sx={{ color: '#6B7280', fontWeight: 500 }}>{item.title}</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', my: 0.5 }}>{item.value}</Typography>
                  <Typography variant="caption" sx={{ color: '#9CA3AF' }}>{item.desc}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* FILTER BAR */}
      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: '16px', border: '1px solid rgba(0,0,0,0.06)' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#111827', mb: 2 }}>
          Search & Filters
        </Typography>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, sm: 8 }}>
            <TextField
              label="Search Diner Details"
              size="small"
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email or phone number..."
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status"
              >
                <MenuItem value="">All Accounts</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={handleReset}
            startIcon={<RestartAltIcon />}
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, color: '#4B5563', borderColor: '#D1D5DB' }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            onClick={handleSearch}
            startIcon={<SearchIcon />}
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, bgcolor: '#111827', '&:hover': { bgcolor: '#1F2937' } }}
          >
            Search
          </Button>
        </Box>
      </Paper>

      {/* DATA TABLE */}
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', borderRadius: '16px', overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#FAFAFA' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Diner Profile</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Phone Number</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Total Orders</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Loyalty Spent</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Joined Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Account Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6, color: '#9CA3AF' }}>
                  No customer records match search query criteria.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ bgcolor: '#E53935', fontSize: '0.85rem' }}>{row.name.charAt(0).toUpperCase()}</Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.name}</Typography>
                        <Typography variant="caption" sx={{ color: '#6B7280' }}>{row.email}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: '#4B5563' }}>{row.phone}</TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>{row.totalOrders} orders</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#111827' }}>${row.totalSpent.toFixed(2)}</TableCell>
                  <TableCell sx={{ color: '#6B7280', fontSize: '0.85rem' }}>{row.joinedDate}</TableCell>
                  <TableCell>
                    <Chip
                      label={row.status}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        bgcolor: row.status === 'Active' ? '#D1FAE5' : '#F3F4F6',
                        color: row.status === 'Active' ? '#059669' : '#4B5563'
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Profile Info">
                      <IconButton size="small" onClick={() => handleOpenView(row)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit Profile Details">
                      <IconButton size="small" onClick={() => handleOpenEdit(row)} sx={{ color: '#3B82F6' }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Account">
                      <IconButton size="small" onClick={() => handleDelete(row.id)} sx={{ color: '#EF4444' }}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* PAGINATION */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Pagination
          count={totalPages}
          page={page}
          onChange={(e, val) => setPage(val)}
          shape="rounded"
          color="primary"
          sx={{
            '& .MuiPaginationItem-root.Mui-selected': { bgcolor: '#E53935', color: '#fff' },
            '& .MuiPaginationItem-root.Mui-selected:hover': { bgcolor: '#C62828' }
          }}
        />
      </Box>

      {/* CREATE / EDIT DIALOG */}
      <Dialog open={formModalOpen} onClose={() => setFormModalOpen(false)} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedCustomer ? 'Edit Profile details' : 'Add New Customer'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <TextField
              label="Full Name *"
              size="small"
              value={form.name}
              onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              error={!!formErrors.name}
              helperText={formErrors.name}
            />
            <TextField
              label="Email Address *"
              size="small"
              type="email"
              value={form.email}
              onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
              error={!!formErrors.email}
              helperText={formErrors.email}
            />
            <TextField
              label="Phone Number *"
              size="small"
              value={form.phone}
              onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
              error={!!formErrors.phone}
              helperText={formErrors.phone}
            />
            <FormControl size="small">
              <InputLabel>Account Status</InputLabel>
              <Select
                value={form.status}
                onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value as any }))}
                label="Account Status"
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setFormModalOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} sx={{ bgcolor: '#E53935', '&:hover': { bgcolor: '#C62828' } }}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* VIEW CUSTOMER PROFILE DETAILS */}
      <Dialog open={viewModalOpen} onClose={() => setViewModalOpen(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Diner Profile Details</DialogTitle>
        <DialogContent dividers>
          {selectedCustomer && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: '#E53935', width: 64, height: 64, fontSize: '1.5rem' }}>
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>{selectedCustomer.name}</Typography>
                  <Typography variant="body2" color="text.secondary">ID: {selectedCustomer.id}</Typography>
                </Box>
              </Box>
              <Divider />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Email Address</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{selectedCustomer.email}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Phone Number</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{selectedCustomer.phone}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedCustomer.status}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        bgcolor: selectedCustomer.status === 'Active' ? '#D1FAE5' : '#F3F4F6',
                        color: selectedCustomer.status === 'Active' ? '#059669' : '#4B5563'
                      }}
                    />
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Registration Date</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{selectedCustomer.joinedDate}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Total Orders Placed</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{selectedCustomer.totalOrders} transactions</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Customer Lifetime Value (LTV)</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 700, color: '#E53935' }}>${selectedCustomer.totalSpent.toFixed(2)}</Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setViewModalOpen(false)}>Close Details</Button>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR ALERT */}
      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} onClose={() => setSnack(prev => ({ ...prev, open: false }))} sx={{ borderRadius: '10px' }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Customers;
