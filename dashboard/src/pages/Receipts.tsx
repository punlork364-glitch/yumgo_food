// src/pages/Receipts.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
  TextField, MenuItem, Select, FormControl, InputLabel, Grid, Card,
  CardContent, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Pagination, Snackbar, Alert, Avatar
} from '@mui/material';
import ReceiptIcon from '@mui/icons-material/Receipt';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EmailIcon from '@mui/icons-material/Email';
import PrintIcon from '@mui/icons-material/Print';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import DeleteIcon from '@mui/icons-material/Delete';

interface ReceiptRecord {
  id: string;
  orderId: string;
  date: string;
  total: number;
  emailSent: boolean;
  status: 'Active' | 'Voided';
}

const initialReceipts: ReceiptRecord[] = [];

const Receipts: React.FC = () => {
  const [receipts, setReceipts] = useState<ReceiptRecord[]>(() => {
    const saved = localStorage.getItem('yumgo_receipts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved receipts:', e);
      }
    }
    return initialReceipts;
  });
  const [filtered, setFiltered] = useState<ReceiptRecord[]>([]);

  // Filters
  const [searchRecId, setSearchRecId] = useState('');
  const [searchOrderId, setSearchOrderId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ recId: '', orderId: '', status: '' });

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // View modal
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptRecord | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    let result = receipts;
    if (appliedFilters.recId) {
      result = result.filter(r => r.id.toLowerCase().includes(appliedFilters.recId.toLowerCase()));
    }
    if (appliedFilters.orderId) {
      result = result.filter(r => r.orderId.toLowerCase().includes(appliedFilters.orderId.toLowerCase()));
    }
    if (appliedFilters.status) {
      result = result.filter(r => r.status === appliedFilters.status);
    }
    setFiltered(result);
    setPage(1);
  }, [receipts, appliedFilters]);

  useEffect(() => {
    localStorage.setItem('yumgo_receipts', JSON.stringify(receipts));
  }, [receipts]);

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnack({ open: true, message, severity });
  };

  const handleSearch = () => {
    setAppliedFilters({
      recId: searchRecId.trim(),
      orderId: searchOrderId.trim(),
      status: statusFilter
    });
  };

  const handleReset = () => {
    setSearchRecId('');
    setSearchOrderId('');
    setStatusFilter('');
    setAppliedFilters({ recId: '', orderId: '', status: '' });
  };

  const handleEmail = (id: string) => {
    setReceipts(prev => prev.map(r => r.id === id ? { ...r, emailSent: true } : r));
    showSnack(`Receipt email sent successfully for ${id}.`);
  };

  const handlePrint = (id: string) => {
    showSnack(`Receipt print payload triggered for ${id}.`);
    window.print();
  };

  const handleVoid = (id: string) => {
    if (window.confirm(`Are you sure you want to void receipt ${id}?`)) {
      setReceipts(prev => prev.map(r => r.id === id ? { ...r, status: 'Voided' } : r));
      showSnack(`Receipt ${id} voided.`);
    }
  };

  const totalReceipts = receipts.length;
  const activeReceipts = receipts.filter(r => r.status === 'Active').length;
  const emailedReceipts = receipts.filter(r => r.emailSent).length;
  const voidedReceipts = receipts.filter(r => r.status === 'Voided').length;

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } }}>
      {/* HEADER */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', fontFamily: 'Inter' }}>
          Digital Receipts
        </Typography>
        <Typography variant="body2" sx={{ color: '#6B7280', mt: 0.5 }}>
          Access invoice logs, reprint customer tickets, and track email dispatch status.
        </Typography>
      </Box>

      {/* STATS CARDS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { title: "Total Invoices", value: totalReceipts, desc: "Cumulative print cycles", icon: <ReceiptIcon sx={{ color: '#2563EB' }} />, bg: '#EFF6FF' },
          { title: "Cleared / Active", value: activeReceipts, desc: "Active business receipts", icon: <ReceiptIcon sx={{ color: '#059669' }} />, bg: '#D1FAE5' },
          { title: "Emailed Invoices", value: emailedReceipts, desc: "Logs sent to customer email", icon: <ReceiptIcon sx={{ color: '#7C3AED' }} />, bg: '#F3E8FF' },
          { title: "Voided Tickets", value: voidedReceipts, desc: "Voided settlement bills", icon: <ReceiptIcon sx={{ color: '#DC2626' }} />, bg: '#FEE2E2' }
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
              label="Receipt #"
              size="small"
              fullWidth
              value={searchRecId}
              onChange={(e) => setSearchRecId(e.target.value)}
              placeholder="e.g. REC-2091"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Order ID"
              size="small"
              fullWidth
              value={searchOrderId}
              onChange={(e) => setSearchOrderId(e.target.value)}
              placeholder="e.g. ORD-9481"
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
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Voided">Voided</MenuItem>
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
              <TableCell sx={{ fontWeight: 600 }}>Receipt #</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Total Amount</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Receipt Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Email Dispatched</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Invoice Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6, color: '#9CA3AF' }}>
                  No digital receipt logs found.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ fontWeight: 600, color: '#E53935' }}>{row.id}</TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>{row.orderId}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#111827' }}>${row.total.toFixed(2)}</TableCell>
                  <TableCell sx={{ color: '#6B7280', fontSize: '0.85rem' }}>{row.date}</TableCell>
                  <TableCell>
                    <Chip
                      label={row.emailSent ? 'Dispatched' : 'Pending'}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        bgcolor: row.emailSent ? '#D1FAE5' : '#FEF3C7',
                        color: row.emailSent ? '#059669' : '#D97706'
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.status}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        bgcolor: row.status === 'Active' ? '#EFF6FF' : '#FEE2E2',
                        color: row.status === 'Active' ? '#2563EB' : '#DC2626'
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Receipt">
                      <IconButton size="small" onClick={() => { setSelectedReceipt(row); setViewModalOpen(true); }}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {row.status === 'Active' && (
                      <>
                        <Tooltip title="Email Copy to Diner">
                          <IconButton size="small" onClick={() => handleEmail(row.id)} sx={{ color: '#7C3AED' }}>
                            <EmailIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Print Receipt Copy">
                          <IconButton size="small" onClick={() => handlePrint(row.id)} sx={{ color: '#10B981' }}>
                            <PrintIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    {row.status === 'Active' && (
                      <Tooltip title="Void Invoice Record">
                        <IconButton size="small" onClick={() => handleVoid(row.id)} sx={{ color: '#EF4444' }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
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

      {/* VIEW MODAL */}
      <Dialog open={viewModalOpen} onClose={() => setViewModalOpen(false)} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Receipt Metadata: {selectedReceipt?.id}</DialogTitle>
        <DialogContent dividers>
          {selectedReceipt && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Receipt Reference</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedReceipt.id}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Order Reference</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#E53935' }}>{selectedReceipt.orderId}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Total Value</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 700 }}>${selectedReceipt.total.toFixed(2)}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Billing Date</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedReceipt.date}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Invoice Status</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedReceipt.status}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        bgcolor: selectedReceipt.status === 'Active' ? '#EFF6FF' : '#FEE2E2',
                        color: selectedReceipt.status === 'Active' ? '#2563EB' : '#DC2626'
                      }}
                    />
                  </Box>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Email Dispatch</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedReceipt.emailSent ? 'Dispatched' : 'Pending'}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        bgcolor: selectedReceipt.emailSent ? '#D1FAE5' : '#FEF3C7',
                        color: selectedReceipt.emailSent ? '#059669' : '#D97706'
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewModalOpen(false)}>Close</Button>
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

export default Receipts;
