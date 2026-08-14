// src/pages/AuditLogs.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
  TextField, MenuItem, Select, FormControl, InputLabel, Grid, Card,
  CardContent, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Pagination, Snackbar, Alert, Avatar
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

interface AuditRecord {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  severity: 'Info' | 'Warning' | 'Critical';
  ipAddress: string;
  payload: string;
}

const initialLogs: AuditRecord[] = [
  { id: "AUD-901", timestamp: "2026-08-04T09:45:00", user: "admin@gmail.com", action: "Updated order status to Preparing", module: "Orders", severity: "Info", ipAddress: "192.168.1.50", payload: '{"order_id": "ORD-9481", "old_status": "Pending", "new_status": "Preparing"}' },
  { id: "AUD-902", timestamp: "2026-08-04T09:40:00", user: "admin@gmail.com", action: "Created new Category: Dinner", module: "Categories", severity: "Info", ipAddress: "192.168.1.50", payload: '{"category_id": "breakfast-3", "name": "Dinner", "slug": "dinner", "order": 3}' },
  { id: "AUD-903", timestamp: "2026-08-04T09:12:00", user: "system@yumgo.com", action: "Webhook dispatch failure for WH-503", module: "Webhooks", severity: "Warning", ipAddress: "127.0.0.1", payload: '{"webhook_id": "WH-503", "endpoint": "https://finance-ledger.net/pay-events", "response_code": 502, "error": "Bad Gateway"}' },
  { id: "AUD-904", timestamp: "2026-08-04T08:50:00", user: "courier@yumgo.com", action: "Unauthorized access attempt to settings config", module: "Security", severity: "Critical", ipAddress: "45.120.91.12", payload: '{"user_id": "usr_90218a", "path": "/api/v1/settings/config", "reason": "Missing admin role permission"}' },
  { id: "AUD-905", timestamp: "2026-08-04T08:31:00", user: "admin@gmail.com", action: "Modified item price: Avocado Toast & Egg", module: "Menu Items", severity: "Info", ipAddress: "192.168.1.50", payload: '{"item_id": "m1", "old_price": 8.00, "new_price": 8.50}' }
];

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditRecord[]>(initialLogs);
  const [filtered, setFiltered] = useState<AuditRecord[]>([]);

  // Search/Filters
  const [searchUser, setSearchUser] = useState('');
  const [searchModule, setSearchModule] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ user: '', module: '', severity: '' });

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // View Modal
  const [selectedLog, setSelectedLog] = useState<AuditRecord | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  useEffect(() => {
    let result = logs;
    if (appliedFilters.user) {
      result = result.filter(l => l.user.toLowerCase().includes(appliedFilters.user.toLowerCase()));
    }
    if (appliedFilters.module) {
      result = result.filter(l => l.module.toLowerCase().includes(appliedFilters.module.toLowerCase()));
    }
    if (appliedFilters.severity) {
      result = result.filter(l => l.severity === appliedFilters.severity);
    }
    setFiltered(result);
    setPage(1);
  }, [logs, appliedFilters]);

  const handleSearch = () => {
    setAppliedFilters({
      user: searchUser.trim(),
      module: searchModule.trim(),
      severity: severityFilter
    });
  };

  const handleReset = () => {
    setSearchUser('');
    setSearchModule('');
    setSeverityFilter('');
    setAppliedFilters({ user: '', module: '', severity: '' });
  };

  const handleOpenView = (log: AuditRecord) => {
    setSelectedLog(log);
    setViewModalOpen(true);
  };

  const getSeverityColor = (severity: AuditRecord['severity']) => {
    switch (severity) {
      case 'Info': return { bg: '#EFF6FF', color: '#2563EB' };
      case 'Warning': return { bg: '#FEF3C7', color: '#D97706' };
      case 'Critical': return { bg: '#FEE2E2', color: '#DC2626' };
    }
  };

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } }}>
      {/* HEADER */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', fontFamily: 'Inter' }}>
          Audit Logs
        </Typography>
        <Typography variant="body2" sx={{ color: '#6B7280', mt: 0.5 }}>
          Inspect developer activity logs, configuration revisions, and security audit records.
        </Typography>
      </Box>

      {/* STATS CARDS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { title: "Total Audited Events", value: logs.length, desc: "Monitored user operations", icon: <ReceiptLongIcon sx={{ color: '#2563EB' }} />, bg: '#EFF6FF' },
          { title: "Critical Warnings", value: logs.filter(l => l.severity === 'Critical').length, desc: "Security events flagged", icon: <ReceiptLongIcon sx={{ color: '#DC2626' }} />, bg: '#FEE2E2' },
          { title: "Configuration Modifies", value: logs.filter(l => l.module === 'Categories' || l.module === 'Menu Items').length, desc: "Database mutations made", icon: <ReceiptLongIcon sx={{ color: '#7C3AED' }} />, bg: '#F3E8FF' },
          { title: "Active Operators", value: Array.from(new Set(logs.map(l => l.user))).length, desc: "Unique users recorded", icon: <ReceiptLongIcon sx={{ color: '#059669' }} />, bg: '#D1FAE5' }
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
              label="Operator Email"
              size="small"
              fullWidth
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              placeholder="e.g. admin@gmail.com"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Audit Module"
              size="small"
              fullWidth
              value={searchModule}
              onChange={(e) => setSearchModule(e.target.value)}
              placeholder="e.g. Orders, Webhooks"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Severity</InputLabel>
              <Select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                label="Severity"
              >
                <MenuItem value="">All Levels</MenuItem>
                <MenuItem value="Info">Info</MenuItem>
                <MenuItem value="Warning">Warning</MenuItem>
                <MenuItem value="Critical">Critical</MenuItem>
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
              <TableCell sx={{ fontWeight: 600 }}>Log ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Timestamp</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Operator</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Action Performed</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Module</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Severity</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>IP Address</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Payload</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#9CA3AF' }}>
                  No audited logs match query criteria.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row) => {
                const badge = getSeverityColor(row.severity);
                return (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 600, color: '#E53935' }}>{row.id}</TableCell>
                    <TableCell sx={{ color: '#6B7280', fontSize: '0.85rem' }}>
                      {new Date(row.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{row.user}</TableCell>
                    <TableCell>{row.action}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{row.module}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.severity}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          bgcolor: badge.bg,
                          color: badge.color
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{row.ipAddress}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="View JSON Payload">
                        <IconButton size="small" onClick={() => handleOpenView(row)}>
                          <VisibilityIcon fontSize="small" />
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
      <Dialog open={viewModalOpen} onClose={() => setViewModalOpen(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Audited Payload Metadata</DialogTitle>
        <DialogContent dividers>
          {selectedLog && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Log Reference</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedLog.id}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Module Area</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#E53935' }}>{selectedLog.module}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Action Summary</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedLog.action}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Severity</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedLog.severity}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        bgcolor: getSeverityColor(selectedLog.severity).bg,
                        color: getSeverityColor(selectedLog.severity).color
                      }}
                    />
                  </Box>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Origin Host IP</Typography>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{selectedLog.ipAddress}</Typography>
                </Grid>
              </Grid>

              <Divider />

              <Typography variant="subtitle2" sx={{ fontWeight: 700 }} color="text.primary">
                Raw Event Payload JSON
              </Typography>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: '10px', overflowX: 'auto' }}>
                <pre style={{ margin: 0, fontSize: '0.82rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                  {JSON.stringify(JSON.parse(selectedLog.payload), null, 2)}
                </pre>
              </Paper>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewModalOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AuditLogs;
