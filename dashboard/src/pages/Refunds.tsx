// src/pages/Refunds.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
  TextField, MenuItem, Select, FormControl, InputLabel, Grid, Card,
  CardContent, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Pagination, Snackbar, Alert, Avatar
} from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

interface RefundRecord {
  id: string;
  orderId: string;
  customerName: string;
  amount: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  date: string;
}

const initialRefunds: RefundRecord[] = [];


const Refunds: React.FC = () => {
  const [refunds, setRefunds] = useState<RefundRecord[]>(initialRefunds);
  const [filtered, setFiltered] = useState<RefundRecord[]>([]);

  // Search/Filters
  const [searchRfdId, setSearchRfdId] = useState('');
  const [searchOrderId, setSearchOrderId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ rfdId: '', orderId: '', status: '' });

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // View modal
  const [selectedRefund, setSelectedRefund] = useState<RefundRecord | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    let result = refunds;
    if (appliedFilters.rfdId) {
      result = result.filter(r => r.id.toLowerCase().includes(appliedFilters.rfdId.toLowerCase()));
    }
    if (appliedFilters.orderId) {
      result = result.filter(r => r.orderId.toLowerCase().includes(appliedFilters.orderId.toLowerCase()));
    }
    if (appliedFilters.status) {
      result = result.filter(r => r.status === appliedFilters.status);
    }
    setFiltered(result);
    setPage(1);
  }, [refunds, appliedFilters]);

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnack({ open: true, message, severity });
  };

  const handleSearch = () => {
    setAppliedFilters({
      rfdId: searchRfdId.trim(),
      orderId: searchOrderId.trim(),
      status: statusFilter
    });
  };

  const handleReset = () => {
    setSearchRfdId('');
    setSearchOrderId('');
    setStatusFilter('');
    setAppliedFilters({ rfdId: '', orderId: '', status: '' });
  };

  const handleProcess = (id: string, approve: boolean) => {
    const nextStatus = approve ? 'Approved' : 'Rejected';
    setRefunds(prev => prev.map(r => r.id === id ? { ...r, status: nextStatus } : r));
    showSnack(`Refund ${id} has been ${nextStatus.toLowerCase()}.`);
  };

  const getStatusColor = (status: RefundRecord['status']) => {
    switch (status) {
      case 'Pending': return { bg: '#FEF3C7', color: '#D97706' };
      case 'Approved': return { bg: '#D1FAE5', color: '#059669' };
      case 'Rejected': return { bg: '#FEE2E2', color: '#DC2626' };
    }
  };

  const totalRefunded = refunds.filter(r => r.status === 'Approved').reduce((sum, r) => sum + r.amount, 0);
  const pendingRefunded = refunds.filter(r => r.status === 'Pending').reduce((sum, r) => sum + r.amount, 0);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } }}>
      {/* HEADER */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', fontFamily: 'Inter' }}>
          Refunds Processing
        </Typography>
        <Typography variant="body2" sx={{ color: '#6B7280', mt: 0.5 }}>
          Inspect incoming merchant dispute tickets, process refunds, or reject payment returns.
        </Typography>
      </Box>

      {/* STATS CARDS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { title: "Total Refund requests", value: refunds.length, desc: "Refund request transactions", icon: <UndoIcon sx={{ color: '#2563EB' }} />, bg: '#EFF6FF' },
          { title: "Pending Audits", value: refunds.filter(r => r.status === 'Pending').length, desc: "Tickets waiting review", icon: <UndoIcon sx={{ color: '#D97706' }} />, bg: '#FEF3C7' },
          { title: "Approved Value", value: `$${totalRefunded.toFixed(2)}`, desc: "Total currency voided back", icon: <UndoIcon sx={{ color: '#059669' }} />, bg: '#D1FAE5' },
          { title: "Pending Claims Value", value: `$${pendingRefunded.toFixed(2)}`, desc: "Requested currency locked", icon: <UndoIcon sx={{ color: '#7C3AED' }} />, bg: '#F3E8FF' }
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
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Refund ID"
              size="small"
              fullWidth
              value={searchRfdId}
              onChange={(e) => setSearchRfdId(e.target.value)}
              placeholder="e.g. RFD-4081"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Order ID"
              size="small"
              fullWidth
              value={searchOrderId}
              onChange={(e) => setSearchOrderId(e.target.value)}
              placeholder="e.g. ORD-9482"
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
                <MenuItem value="">All Requests</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Approved">Approved</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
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

      {/* TABLE */}
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', borderRadius: '16px', overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#FAFAFA' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Refund ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Customer Name</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Claim Value</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Reason Summary</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Claim Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Dispute Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#9CA3AF' }}>
                  No payment refund claims found.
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
                    <TableCell sx={{ fontSize: '0.85rem', color: '#4B5563', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {row.reason}
                    </TableCell>
                    <TableCell sx={{ color: '#6B7280', fontSize: '0.85rem' }}>{row.date}</TableCell>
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
                      <Tooltip title="View Refund Details">
                        <IconButton size="small" onClick={() => { setSelectedRefund(row); setViewModalOpen(true); }}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {row.status === 'Pending' && (
                        <>
                          <Tooltip title="Approve Claim">
                            <IconButton size="small" onClick={() => handleProcess(row.id, true)} sx={{ color: '#10B981' }}>
                              <CheckIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reject Claim">
                            <IconButton size="small" onClick={() => handleProcess(row.id, false)} sx={{ color: '#EF4444' }}>
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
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

      {/* VIEW MODAL */}
      <Dialog open={viewModalOpen} onClose={() => setViewModalOpen(false)} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Refund Ticket Breakdown</DialogTitle>
        <DialogContent dividers>
          {selectedRefund && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Refund ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedRefund.id}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Order ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#E53935' }}>{selectedRefund.orderId}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Customer Profile</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedRefund.customerName}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Claim Currency</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 700 }}>${selectedRefund.amount.toFixed(2)}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Filing Date</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedRefund.date}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Filing Dispute Reason</Typography>
                  <Typography variant="body2" sx={{ fontStyle: 'italic', color: '#4B5563' }}>"{selectedRefund.reason}"</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Claim Status</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedRefund.status}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        bgcolor: getStatusColor(selectedRefund.status).bg,
                        color: getStatusColor(selectedRefund.status).color
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setViewModalOpen(false)}>Close details</Button>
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

export default Refunds;
