// src/pages/Orders.tsx
// Wired to the real FastAPI backend — no mock data, no localStorage.
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
  TextField, MenuItem, Select, FormControl, InputLabel, Grid, Card,
  CardContent, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Pagination, Alert, Snackbar, Avatar, CircularProgress,
  Badge,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import RefreshIcon from '@mui/icons-material/Refresh';

import * as XLSX from 'xlsx';

import {
  fetchOrders,
  fetchOrderSummary,
  updateOrderStatus,
  deleteOrder,
  centsToDisplay,
  orderTypeLabel,
  statusLabel,
  statusColors,
  STATUS_FLOW,
  Order,
  OrderSummary,
  OrderStatusValue,
} from '../services/orderService';

// ─── Constants ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 10;
const POLL_INTERVAL_MS = 15_000; // 15 seconds

// ─── Component ────────────────────────────────────────────────────────────────
const Orders: React.FC = () => {
  // Data
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState<OrderSummary>({
    orders_today: 0,
    revenue_today_cents: 0,
    pending_count: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Pagination
  const [page, setPage] = useState(1);

  // Dialogs
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [editOrder, setEditOrder] = useState<Order | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Snackbar
  const [snack, setSnack] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info',
  });

  // Polling ref — tracks order count to detect new arrivals
  const prevOrderCountRef = useRef<number>(0);
  const pollingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Data Fetching ──────────────────────────────────────────────────────────

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [fetchedOrders, fetchedSummary] = await Promise.all([
        fetchOrders(),
        fetchOrderSummary(),
      ]);

      // Detect new orders for snackbar notification (only after initial load)
      if (prevOrderCountRef.current > 0 && fetchedOrders.length > prevOrderCountRef.current) {
        const diff = fetchedOrders.length - prevOrderCountRef.current;
        showSnack(`🔔 ${diff} new order${diff > 1 ? 's' : ''} received!`, 'info');
      }
      prevOrderCountRef.current = fetchedOrders.length;

      setOrders(fetchedOrders);
      setSummary(fetchedSummary);
    } catch (err: any) {
      if (!silent) showSnack(err.message || 'Failed to load orders', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Start polling
    pollingTimerRef.current = setInterval(() => {
      loadData(true); // silent refresh
    }, POLL_INTERVAL_MS);

    return () => {
      if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
    };
  }, [loadData]);

  // ─── Snackbar ────────────────────────────────────────────────────────────────

  const showSnack = (message: string, severity: 'success' | 'error' | 'info' = 'success') => {
    setSnack({ open: true, message, severity });
  };

  // ─── Filtering ───────────────────────────────────────────────────────────────

  const handleReset = () => {
    setSearchQuery('');
    setFilterStatus('');
    setFilterDate('');
    setPage(1);
  };

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      o.order_number.toLowerCase().includes(q) ||
      (o.customer_name ?? '').toLowerCase().includes(q) ||
      o.items.some((it) => (it.menu_item_name ?? '').toLowerCase().includes(q));

    const matchesStatus = !filterStatus || o.status === filterStatus;

    const matchesDate =
      !filterDate || (o.created_at && o.created_at.startsWith(filterDate));

    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalPages = Math.ceil(filteredOrders.length / PAGE_SIZE) || 1;
  const paginated = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, filterStatus, filterDate]);

  // ─── Status Update ───────────────────────────────────────────────────────────

  const handleStatusUpdate = async (orderId: string, status: OrderStatusValue) => {
    setStatusLoading(true);
    try {
      const updated = await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setEditOrder(null);
      showSnack(`Order status updated to "${statusLabel(status)}" successfully.`);
    } catch (err: any) {
      showSnack(err.message || 'Failed to update status', 'error');
    } finally {
      setStatusLoading(false);
    }
  };

  // ─── Delete Order ─────────────────────────────────────────────────────────────

  const handleDelete = async (order: Order) => {
    if (!window.confirm(`Delete order ${order.order_number}? This cannot be undone.`)) return;
    try {
      await deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      showSnack(`Order ${order.order_number} deleted.`);
    } catch (err: any) {
      showSnack(err.message || 'Failed to delete order', 'error');
    }
  };

  // ─── Excel Export ─────────────────────────────────────────────────────────────

  const handleExport = () => {
    const rows = filteredOrders.map((o) => ({
      'Order Number': o.order_number,
      'Customer': o.customer_name ?? 'Walk-in',
      'Order Type': orderTypeLabel(o.order_type),
      'Status': statusLabel(o.status),
      'Payment Status': o.payment_status,
      'Items': o.items.map((it) => `${it.menu_item_name ?? it.menu_item_id} x${it.quantity}`).join(', '),
      'Subtotal': (o.subtotal_cents / 100).toFixed(2),
      'Discount': (o.discount_cents / 100).toFixed(2),
      'Tax': (o.tax_cents / 100).toFixed(2),
      'Total': (o.total_cents / 100).toFixed(2),
      'Note': o.note ?? '',
      'Created At': o.created_at ? new Date(o.created_at).toLocaleString() : '',
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Orders');
    XLSX.writeFile(wb, `yumgo_orders_${new Date().toISOString().slice(0, 10)}.xlsx`);
    showSnack('Orders exported to Excel.');
  };

  // ─── Render ───────────────────────────────────────────────────────────────────

  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        ml: { xs: 0, md: '240px' },
        animation: 'fadeIn 0.5s ease-in-out',
        '@keyframes fadeIn': { from: { opacity: 0 }, to: { opacity: 1 } },
      }}
    >
      {/* ── HEADER ── */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: 4,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', fontFamily: 'Inter' }}>
            Orders Management
          </Typography>
          <Typography variant="body2" sx={{ color: '#6B7280', mt: 0.5 }}>
            Live order tracking, status management and kitchen workflow.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Tooltip title="Refresh now">
            <IconButton
              onClick={() => loadData()}
              disabled={loading}
              sx={{
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                bgcolor: '#fff',
                '&:hover': { bgcolor: '#F9FAFB' },
              }}
            >
              {loading ? <CircularProgress size={18} /> : <RefreshIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExport}
            sx={{
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 600,
              borderColor: '#D1D5DB',
              color: '#374151',
              '&:hover': { bgcolor: '#F9FAFB' },
            }}
          >
            Export Excel
          </Button>
        </Box>
      </Box>

      {/* ── SUMMARY CARDS ── */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          {
            title: 'Orders Today',
            value: summary.orders_today,
            desc: 'Total orders placed today',
            icon: <ShoppingCartIcon sx={{ fontSize: 28, color: '#2563EB' }} />,
            color: '#EFF6FF',
          },
          {
            title: 'Revenue Today',
            value: centsToDisplay(summary.revenue_today_cents),
            desc: 'Non-cancelled orders',
            icon: <AttachMoneyIcon sx={{ fontSize: 28, color: '#059669' }} />,
            color: '#D1FAE5',
          },
          {
            title: 'Pending Orders',
            value: summary.pending_count,
            desc: 'Awaiting confirmation',
            icon: <HourglassEmptyIcon sx={{ fontSize: 28, color: '#D97706' }} />,
            color: '#FEF3C7',
            alert: summary.pending_count > 0,
          },
        ].map((stat, i) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
            <Card
              elevation={0}
              sx={{
                borderRadius: '16px',
                border: stat.alert
                  ? '1px solid #FCD34D'
                  : '1px solid rgba(0,0,0,0.05)',
                boxShadow: stat.alert
                  ? '0 4px 20px rgba(217,119,6,0.12)'
                  : '0 4px 20px rgba(0,0,0,0.02)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.06)',
                },
              }}
            >
              <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3, gap: 2 }}>
                <Avatar
                  sx={{ bgcolor: stat.color, width: 56, height: 56, borderRadius: '12px' }}
                >
                  {stat.alert ? (
                    <Badge badgeContent={stat.value as number} color="error" max={99}>
                      {stat.icon}
                    </Badge>
                  ) : (
                    stat.icon
                  )}
                </Avatar>
                <Box>
                  <Typography variant="body2" sx={{ color: '#6B7280', fontWeight: 500 }}>
                    {stat.title}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', my: 0.5 }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
                    {stat.desc}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* ── SEARCH & FILTERS ── */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: '16px',
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#111827', mb: 2 }}>
          Search & Filters
        </Typography>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          {/* Search */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              label="Search"
              size="small"
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Order #, customer, or item…"
              slotProps={{
                input: {
                  startAdornment: (
                    <SearchIcon sx={{ color: '#9CA3AF', mr: 1, fontSize: 18 }} />
                  ),
                },
              }}
            />
          </Grid>

          {/* Status filter */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                label="Status"
              >
                <MenuItem value="">All Statuses</MenuItem>
                {STATUS_FLOW.map((s) => (
                  <MenuItem key={s.status} value={s.status}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Date filter */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              type="date"
              size="small"
              fullWidth
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              label="Order Date"
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={handleReset}
            startIcon={<RestartAltIcon />}
            sx={{
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              color: '#4B5563',
              borderColor: '#D1D5DB',
            }}
          >
            Reset
          </Button>
        </Box>
      </Paper>

      {/* ── ORDERS TABLE ── */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: '1px solid rgba(0,0,0,0.05)',
          borderRadius: '16px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
          overflow: 'hidden',
        }}
      >
        <Table>
          <TableHead sx={{ bgcolor: '#FAFAFA' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Order #</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Items</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Total</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                  <CircularProgress size={32} sx={{ color: '#E53935' }} />
                  <Typography variant="body2" sx={{ color: '#9CA3AF', mt: 2 }}>
                    Loading orders…
                  </Typography>
                </TableCell>
              </TableRow>
            ) : paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 8, color: '#9CA3AF' }}>
                  {orders.length === 0
                    ? 'No orders in the database yet.'
                    : 'No orders match your filters.'}
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row) => {
                const badge = statusColors[row.status] ?? { bg: '#F3F4F6', color: '#374151' };
                const itemsSummary = row.items
                  .map((it) => `${it.menu_item_name ?? '—'} ×${it.quantity}`)
                  .join(', ');
                const createdDate = row.created_at
                  ? new Date(row.created_at).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—';

                return (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      '&:last-child td': { border: 0 },
                      transition: 'background-color 0.2s ease',
                    }}
                  >
                    {/* Order # */}
                    <TableCell sx={{ fontWeight: 600, color: '#E53935', whiteSpace: 'nowrap' }}>
                      {row.order_number}
                    </TableCell>

                    {/* Customer */}
                    <TableCell sx={{ fontWeight: 500 }}>
                      {row.customer_name ?? (
                        <Typography component="span" sx={{ color: '#9CA3AF', fontSize: '0.85rem' }}>
                          Walk-in
                        </Typography>
                      )}
                    </TableCell>

                    {/* Order Type */}
                    <TableCell>
                      <Chip
                        label={orderTypeLabel(row.order_type)}
                        size="small"
                        sx={{
                          fontWeight: 500,
                          fontSize: '0.75rem',
                          bgcolor:
                            row.order_type === 'delivery'
                              ? '#FFF1F2'
                              : row.order_type === 'takeaway'
                              ? '#F0FDF4'
                              : '#F0FDFA',
                          color:
                            row.order_type === 'delivery'
                              ? '#E11D48'
                              : row.order_type === 'takeaway'
                              ? '#16A34A'
                              : '#0D9488',
                        }}
                      />
                    </TableCell>

                    {/* Items */}
                    <TableCell
                      sx={{
                        fontSize: '0.82rem',
                        color: '#4B5563',
                        maxWidth: 280,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Tooltip title={itemsSummary} placement="top">
                        <span>{itemsSummary || '—'}</span>
                      </Tooltip>
                    </TableCell>

                    {/* Total */}
                    <TableCell sx={{ fontWeight: 700, color: '#111827', whiteSpace: 'nowrap' }}>
                      {centsToDisplay(row.total_cents)}
                    </TableCell>

                    {/* Date */}
                    <TableCell sx={{ fontSize: '0.82rem', color: '#6B7280', whiteSpace: 'nowrap' }}>
                      {createdDate}
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <Chip
                        label={statusLabel(row.status)}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          bgcolor: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.color}33`,
                        }}
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="View Details">
                        <IconButton size="small" onClick={() => setViewOrder(row)} sx={{ color: '#4B5563' }}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Update Status">
                        <IconButton
                          size="small"
                          onClick={() => setEditOrder(row)}
                          sx={{ color: '#3B82F6' }}
                          disabled={row.status === 'cancelled' || row.status === 'completed'}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Order">
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(row)}
                          sx={{ color: '#EF4444' }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ── PAGINATION ── */}
      {!loading && filteredOrders.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
          <Typography variant="body2" sx={{ color: '#6B7280' }}>
            Showing {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filteredOrders.length)} of {filteredOrders.length} orders
          </Typography>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, val) => setPage(val)}
            shape="rounded"
            color="primary"
            sx={{
              '& .MuiPaginationItem-root.Mui-selected': { bgcolor: '#E53935', color: '#fff' },
              '& .MuiPaginationItem-root.Mui-selected:hover': { bgcolor: '#C62828' },
            }}
          />
        </Box>
      )}

      {/* ── DIALOG: VIEW ORDER DETAIL ── */}
      <Dialog
        open={!!viewOrder}
        onClose={() => setViewOrder(null)}
        maxWidth="sm"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          Order Details: {viewOrder?.order_number}
        </DialogTitle>
        <DialogContent dividers>
          {viewOrder && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Meta */}
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Customer</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {viewOrder.customer_name ?? 'Walk-in'}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Order Type</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {orderTypeLabel(viewOrder.order_type)}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={statusLabel(viewOrder.status)}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        bgcolor: statusColors[viewOrder.status]?.bg,
                        color: statusColors[viewOrder.status]?.color,
                      }}
                    />
                  </Box>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Payment Status</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                    {viewOrder.payment_status}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Created</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {viewOrder.created_at
                      ? new Date(viewOrder.created_at).toLocaleString()
                      : '—'}
                  </Typography>
                </Grid>
                {viewOrder.shipping_address && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">Delivery Address</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {typeof viewOrder.shipping_address === 'string'
                        ? viewOrder.shipping_address
                        : JSON.stringify(viewOrder.shipping_address)}
                    </Typography>
                  </Grid>
                )}
                {viewOrder.note && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">Kitchen Note</Typography>
                    <Typography variant="body2" sx={{ fontStyle: 'italic', color: '#4B5563' }}>
                      "{viewOrder.note}"
                    </Typography>
                  </Grid>
                )}
              </Grid>

              <Divider sx={{ my: 1 }} />

              {/* Items */}
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Ordered Items ({viewOrder.items.length})
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Item</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>Qty</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>Unit Price</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>Subtotal</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {viewOrder.items.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{item.menu_item_name ?? item.menu_item_id}</TableCell>
                      <TableCell align="center">{item.quantity}</TableCell>
                      <TableCell align="right">{centsToDisplay(item.unit_price_cents)}</TableCell>
                      <TableCell align="right">
                        {centsToDisplay(item.unit_price_cents * item.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Totals */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5,
                  alignSelf: 'flex-end',
                  width: 230,
                  mt: 1,
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Subtotal:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {centsToDisplay(viewOrder.subtotal_cents)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Tax (10%):</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {centsToDisplay(viewOrder.tax_cents)}
                  </Typography>
                </Box>
                {viewOrder.discount_cents > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="error">Discount:</Typography>
                    <Typography variant="body2" color="error" sx={{ fontWeight: 600 }}>
                      -{centsToDisplay(viewOrder.discount_cents)}
                    </Typography>
                  </Box>
                )}
                <Divider sx={{ my: 0.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body1" sx={{ fontWeight: 700 }}>Grand Total:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 700 }} color="#E53935">
                    {centsToDisplay(viewOrder.total_cents)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setViewOrder(null)} sx={{ textTransform: 'none' }}>
            Close
          </Button>
          {viewOrder &&
            viewOrder.status !== 'cancelled' &&
            viewOrder.status !== 'completed' && (
              <Button
                variant="contained"
                onClick={() => { setEditOrder(viewOrder); setViewOrder(null); }}
                sx={{ bgcolor: '#E53935', textTransform: 'none', '&:hover': { bgcolor: '#C62828' } }}
              >
                Update Status
              </Button>
            )}
        </DialogActions>
      </Dialog>

      {/* ── DIALOG: UPDATE STATUS ── */}
      <Dialog
        open={!!editOrder}
        onClose={() => setEditOrder(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Update Status: {editOrder?.order_number}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, py: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Select the new workflow state for this order:
            </Typography>
            {STATUS_FLOW.map((state) => {
              const isCurrent = editOrder?.status === state.status;
              const isCancelled = state.status === 'cancelled';
              return (
                <Button
                  key={state.status}
                  variant={isCurrent ? 'contained' : 'outlined'}
                  disabled={statusLoading}
                  onClick={() =>
                    editOrder && handleStatusUpdate(editOrder.id, state.status)
                  }
                  sx={{
                    justifyContent: 'flex-start',
                    textTransform: 'none',
                    py: 1.5,
                    px: 2,
                    borderRadius: '10px',
                    borderColor: isCancelled ? '#FEE2E2' : '#E2E8F0',
                    color: isCurrent ? '#fff' : isCancelled ? '#DC2626' : '#111827',
                    bgcolor: isCurrent
                      ? '#E53935'
                      : isCancelled
                      ? '#FFF5F5'
                      : 'transparent',
                    '&:hover': {
                      bgcolor: isCurrent
                        ? '#C62828'
                        : isCancelled
                        ? '#FEE2E2'
                        : '#F8FAFC',
                      borderColor: isCancelled ? '#FCA5A5' : '#CBD5E1',
                    },
                  }}
                >
                  <Box sx={{ textAlign: 'left' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {state.label}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: isCurrent ? 'rgba(255,255,255,0.8)' : '#6B7280',
                      }}
                    >
                      {state.desc}
                    </Typography>
                  </Box>
                </Button>
              );
            })}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setEditOrder(null)}
            disabled={statusLoading}
            sx={{ textTransform: 'none' }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── SNACKBAR ── */}
      <Snackbar
        open={snack.open}
        autoHideDuration={5000}
        onClose={() => setSnack((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snack.severity}
          onClose={() => setSnack((prev) => ({ ...prev, open: false }))}
          sx={{ borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
          icon={snack.severity === 'info' ? <NotificationsActiveIcon /> : undefined}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Orders;
