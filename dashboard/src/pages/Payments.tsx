// src/pages/Payments.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
  TextField, MenuItem, Select, FormControl, InputLabel, Grid, Card,
  CardContent, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Pagination, Snackbar, Alert, Avatar, CircularProgress
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
import VisibilityIcon from '@mui/icons-material/Visibility';
import UndoIcon from '@mui/icons-material/Undo';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { apiGet, apiPost } from '../api/client';

interface PaymentRecord {
  id: string;
  orderId: string;
  customerName: string;
  amount: number;
  method: 'Cash' | 'Card' | 'Online';
  status: 'Succeeded' | 'Pending' | 'Failed' | 'Refunded';
  createdTime: string;
}

const Payments: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtered, setFiltered] = useState<PaymentRecord[]>([]);

  // Search/Filters
  const [searchPayId, setSearchPayId] = useState('');
  const [searchOrderId, setSearchOrderId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ payId: '', orderId: '', status: '', method: '' });

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // View modal
  const [selectedPay, setSelectedPay] = useState<PaymentRecord | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    let result = payments;
    if (appliedFilters.payId) {
      result = result.filter(p => p.id.toLowerCase().includes(appliedFilters.payId.toLowerCase()));
    }
    if (appliedFilters.orderId) {
      result = result.filter(p => p.orderId.toLowerCase().includes(appliedFilters.orderId.toLowerCase()));
    }
    if (appliedFilters.status) {
      result = result.filter(p => p.status === appliedFilters.status);
    }
    if (appliedFilters.method) {
      result = result.filter(p => p.method === appliedFilters.method);
    }
    setFiltered(result);
    setPage(1);
  }, [payments, appliedFilters]);

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnack({ open: true, message, severity });
  };

  const handleSearch = () => {
    setAppliedFilters({
      payId: searchPayId.trim(),
      orderId: searchOrderId.trim(),
      status: statusFilter,
      method: methodFilter
    });
  };

  const handleReset = () => {
    setSearchPayId('');
    setSearchOrderId('');
    setStatusFilter('');
    setMethodFilter('');
    setAppliedFilters({ payId: '', orderId: '', status: '', method: '' });
  };

  const handleView = (pay: PaymentRecord) => {
    setSelectedPay(pay);
    setViewModalOpen(true);
  };

  const handleRefund = (id: string) => {
    if (window.confirm(`Are you sure you want to refund payment ${id}?`)) {
      setPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'Refunded' } : p));
      showSnack(`Payment ${id} has been refunded.`);
    }
  };

  const getStatusColor = (status: PaymentRecord['status']) => {
    switch (status) {
      case 'Succeeded': return { bg: '#D1FAE5', color: '#059669' };
      case 'Pending': return { bg: '#FEF3C7', color: '#D97706' };
      case 'Failed': return { bg: '#FEE2E2', color: '#DC2626' };
      case 'Refunded': return { bg: '#DBEAFE', color: '#2563EB' };
    }
  };

  const grossVolume = payments.filter(p => p.status === 'Succeeded').reduce((sum, p) => sum + p.amount, 0);
  const pendingVolume = payments.filter(p => p.status === 'Pending').reduce((sum, p) => sum + p.amount, 0);
  const failedVolume = payments.filter(p => p.status === 'Failed').reduce((sum, p) => sum + p.amount, 0);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } }}>
      {/* HEADER */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', fontFamily: 'Inter' }}>
          Payment Transactions
        </Typography>
        <Typography variant="body2" sx={{ color: '#6B7280', mt: 0.5 }}>
          Monitor gross payment volumes, inspect charge details, and authorize payment refunds.
        </Typography>
      </Box>

      {/* STATS CARDS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { title: "Gross Volume", value: `$${grossVolume.toFixed(2)}`, desc: "Gross volume processed", icon: <PaymentIcon sx={{ color: '#059669' }} />, bg: '#D1FAE5' },
          { title: "Pending Settle", value: `$${pendingVolume.toFixed(2)}`, desc: "Funds awaiting confirmation", icon: <PaymentIcon sx={{ color: '#D97706' }} />, bg: '#FEF3C7' },
          { title: "Failed Processing", value: `$${failedVolume.toFixed(2)}`, desc: "Declined transactions total", icon: <PaymentIcon sx={{ color: '#DC2626' }} />, bg: '#FEE2E2' },
          { title: "Successful Counts", value: payments.filter(p => p.status === 'Succeeded').length, desc: "Total transactions cleared", icon: <PaymentIcon sx={{ color: '#2563EB' }} />, bg: '#EFF6FF' }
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

      {/* SEARCH/FILTERS */}
      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: '16px', border: '1px solid rgba(0,0,0,0.06)' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#111827', mb: 2 }}>
          Search & Filters
        </Typography>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              label="Payment ID"
              size="small"
              fullWidth
              value={searchPayId}
              onChange={(e) => setSearchPayId(e.target.value)}
              placeholder="e.g. PAY-1081"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              label="Order ID"
              size="small"
              fullWidth
              value={searchOrderId}
              onChange={(e) => setSearchOrderId(e.target.value)}
              placeholder="e.g. ORD-9481"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status"
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Succeeded">Succeeded</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Failed">Failed</MenuItem>
                <MenuItem value="Refunded">Refunded</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Method</InputLabel>
              <Select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                label="Method"
              >
                <MenuItem value="">All Methods</MenuItem>
                <MenuItem value="Cash">Cash</MenuItem>
                <MenuItem value="Card">Card</MenuItem>
                <MenuItem value="Online">Online</MenuItem>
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
              <TableCell sx={{ fontWeight: 600 }}>Payment ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Customer Name</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Total Amount</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Settlement Method</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Settle Time</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#9CA3AF' }}>
                  No payment events match filter requirements.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row) => {
                const badge = getStatusColor(row.status);
                return (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 600, color: '#E53935' }}>{row.id}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{row.orderId}</TableCell>
                    <TableCell>{row.customerName}</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#111827' }}>${row.amount.toFixed(2)}</TableCell>
                    <TableCell>{row.method}</TableCell>
                    <TableCell sx={{ color: '#6B7280', fontSize: '0.85rem' }}>
                      {new Date(row.createdTime).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.status}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          bgcolor: badge.bg,
                          color: badge.color
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="View Settlement Info">
                        <IconButton size="small" onClick={() => handleView(row)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {row.status === 'Succeeded' && (
                        <Tooltip title="Refund Payment">
                          <IconButton size="small" onClick={() => handleRefund(row.id)} sx={{ color: '#2563EB' }}>
                            <UndoIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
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

      {/* DETAILS DIALOG */}
      <Dialog open={viewModalOpen} onClose={() => setViewModalOpen(false)} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Transaction Breakdown</DialogTitle>
        <DialogContent dividers>
          {selectedPay && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Payment Reference</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedPay.id}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Order Reference</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#E53935' }}>{selectedPay.orderId}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Customer Profile</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedPay.customerName}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Settlement Value</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 700, color: '#111827' }}>${selectedPay.amount.toFixed(2)}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Gateway Method</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedPay.method}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Settle Timestamp</Typography>
                  <Typography variant="body2">{new Date(selectedPay.createdTime).toLocaleString()}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Gateway Status</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedPay.status}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        bgcolor: getStatusColor(selectedPay.status).bg,
                        color: getStatusColor(selectedPay.status).color
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setViewModalOpen(false)}>Close Details</Button>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} onClose={() => setSnack(prev => ({ ...prev, open: false }))} sx={{ borderRadius: '10px' }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Payments;
