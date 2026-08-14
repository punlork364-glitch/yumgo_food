// src/pages/Webhooks.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
  TextField, MenuItem, Select, FormControl, InputLabel, Grid, Card,
  CardContent, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Pagination, Snackbar, Alert, Avatar, Checkbox, ListItemText,
  FormControlLabel, Switch
} from '@mui/material';
import HubIcon from '@mui/icons-material/Hub';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import KeyIcon from '@mui/icons-material/Key';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SearchIcon from '@mui/icons-material/Search';

interface WebhookRecord {
  id: string;
  url: string;
  events: string[];
  status: 'Active' | 'Disabled';
  secret: string;
  createdDate: string;
}

const initialWebhooks: WebhookRecord[] = [
  { id: "WH-501", url: "https://api.dinersclub.com/v1/webhook", events: ["order.created", "order.completed"], status: "Active", secret: "whsec_A98dJ281uK0932s10a", createdDate: "2026-03-10" },
  { id: "WH-502", url: "https://integrations.yumgo-couriers.org/hooks/delivery", events: ["order.preparing", "order.ready", "order.out_for_delivery"], status: "Active", secret: "whsec_B28dK919aJ1028s77x", createdDate: "2026-04-12" },
  { id: "WH-503", url: "https://finance-ledger.net/pay-events", events: ["payment.succeeded", "refund.processed"], status: "Disabled", secret: "whsec_C18kL0938s1298a00p", createdDate: "2026-05-01" }
];

const availableEvents = [
  "order.created",
  "order.preparing",
  "order.ready",
  "order.out_for_delivery",
  "order.completed",
  "order.cancelled",
  "payment.succeeded",
  "refund.processed"
];

const Webhooks: React.FC = () => {
  const [webhooks, setWebhooks] = useState<WebhookRecord[]>(initialWebhooks);
  const [filtered, setFiltered] = useState<WebhookRecord[]>([]);

  // Search/Filters
  const [searchUrl, setSearchUrl] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ url: '', status: '' });

  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<WebhookRecord | null>(null);

  // Form States
  const [form, setForm] = useState({
    url: '',
    status: 'Active' as 'Active' | 'Disabled',
    events: [] as string[]
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showSecretId, setShowSecretId] = useState<string | null>(null);

  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    let result = webhooks;
    if (appliedFilters.url) {
      result = result.filter(w => w.url.toLowerCase().includes(appliedFilters.url.toLowerCase()));
    }
    if (appliedFilters.status) {
      result = result.filter(w => w.status === appliedFilters.status);
    }
    setFiltered(result);
  }, [webhooks, appliedFilters]);

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnack({ open: true, message, severity });
  };

  const handleSearch = () => {
    setAppliedFilters({ url: searchUrl.trim(), status: statusFilter });
  };

  const handleReset = () => {
    setSearchUrl('');
    setStatusFilter('');
    setAppliedFilters({ url: '', status: '' });
  };

  const handleOpenAdd = () => {
    setSelectedWebhook(null);
    setForm({ url: '', status: 'Active', events: [] });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const handleOpenEdit = (wh: WebhookRecord) => {
    setSelectedWebhook(wh);
    setForm({ url: wh.url, status: wh.status, events: wh.events });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(`Are you sure you want to delete webhook endpoint ${id}?`)) {
      setWebhooks(prev => prev.filter(w => w.id !== id));
      showSnack(`Webhook ${id} deleted.`);
    }
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!form.url.trim() || !form.url.startsWith('https://')) {
      errors.url = 'Valid HTTPS URL is required';
    }
    if (form.events.length === 0) {
      errors.events = 'Select at least one event type subscription';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    if (selectedWebhook) {
      setWebhooks(prev => prev.map(w => w.id === selectedWebhook.id ? { ...w, ...form } : w));
      showSnack('Webhook endpoint modified.');
    } else {
      const newWh: WebhookRecord = {
        id: `WH-50${webhooks.length + 1}`,
        url: form.url.trim(),
        events: form.events,
        status: form.status,
        secret: `whsec_${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`,
        createdDate: new Date().toISOString().split('T')[0]
      };
      setWebhooks(prev => [...prev, newWh]);
      showSnack('New webhook endpoint registered.');
    }
    setFormModalOpen(false);
  };

  const handleToggleEvent = (event: string) => {
    const isSelected = form.events.includes(event);
    const updated = isSelected ? form.events.filter(e => e !== event) : [...form.events, event];
    setForm(prev => ({ ...prev, events: updated }));
  };

  const toggleWebhookStatus = (wh: WebhookRecord) => {
    const nextStatus = wh.status === 'Active' ? 'Disabled' : 'Active';
    setWebhooks(prev => prev.map(w => w.id === wh.id ? { ...w, status: nextStatus } : w));
    showSnack(`Endpoint ${wh.id} is now ${nextStatus.toLowerCase()}.`);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } }}>
      {/* HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', fontFamily: 'Inter' }}>
            Webhook Integrations
          </Typography>
          <Typography variant="body2" sx={{ color: '#6B7280', mt: 0.5 }}>
            Configure and subscribe to server-sent events for external API consumers in real time.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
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
          Add Endpoint
        </Button>
      </Box>

      {/* FILTER PANEL */}
      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: '16px', border: '1px solid rgba(0,0,0,0.06)' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#111827', mb: 2 }}>
          Search & Filters
        </Typography>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, sm: 8 }}>
            <TextField
              label="Endpoint Destination URL"
              size="small"
              fullWidth
              value={searchUrl}
              onChange={(e) => setSearchUrl(e.target.value)}
              placeholder="Search by endpoint address..."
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
                <MenuItem value="Disabled">Disabled</MenuItem>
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
              <TableCell sx={{ fontWeight: 600 }}>Webhook ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Destination Endpoint URL</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Events Subscribed</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Signing Secret</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Registered Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6, color: '#9CA3AF' }}>
                  No webhook endpoints registered matching filters.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ fontWeight: 600, color: '#E53935' }}>{row.id}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{row.url}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {row.events.map((evt, idx) => (
                        <Chip key={idx} label={evt} size="small" sx={{ fontSize: '0.7rem', fontWeight: 500 }} />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        {showSecretId === row.id ? row.secret : '••••••••••••••••'}
                      </Typography>
                      <Tooltip title="Reveal Secret Key">
                        <IconButton size="small" onClick={() => setShowSecretId(showSecretId === row.id ? null : row.id)}>
                          <KeyIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: '#6B7280', fontSize: '0.85rem' }}>{row.createdDate}</TableCell>
                  <TableCell>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={row.status === 'Active'}
                          onChange={() => toggleWebhookStatus(row)}
                          size="small"
                          sx={{
                            '& .MuiSwitch-switchBase.Mui-checked': { color: '#E53935' },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#E53935' },
                          }}
                        />
                      }
                      label={
                        <Typography variant="caption" sx={{ fontWeight: 600, color: row.status === 'Active' ? '#059669' : '#6B7280' }}>
                          {row.status}
                        </Typography>
                      }
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit Endpoint Settings">
                      <IconButton size="small" onClick={() => handleOpenEdit(row)} sx={{ color: '#3B82F6', mr: 0.5 }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove Endpoint">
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

      {/* CREATE/EDIT DIALOG */}
      <Dialog open={formModalOpen} onClose={() => setFormModalOpen(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedWebhook ? 'Edit Endpoint Details' : 'Register New Webhook Endpoint'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            <TextField
              label="Endpoint Destination URL *"
              placeholder="https://yourdomain.com/webhooks"
              size="small"
              value={form.url}
              onChange={(e) => setForm(prev => ({ ...prev, url: e.target.value }))}
              error={!!formErrors.url}
              helperText={formErrors.url || 'Destination URL must begin with HTTPS protocol'}
            />
            <FormControl size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={form.status}
                onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value as any }))}
                label="Status"
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Disabled">Disabled</MenuItem>
              </Select>
            </FormControl>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Event Subscriptions *
              </Typography>
              {formErrors.events && (
                <Alert severity="error" sx={{ mb: 1.5, py: 0.2, px: 1, fontSize: '0.75rem', borderRadius: '8px' }}>
                  {formErrors.events}
                </Alert>
              )}
              <Paper variant="outlined" sx={{ p: 1.5, maxHeight: '200px', overflowY: 'auto', borderRadius: '10px' }}>
                <Grid container spacing={1}>
                  {availableEvents.map((evt) => {
                    const checked = form.events.includes(evt);
                    return (
                      <Grid size={{ xs: 12, sm: 6 }} key={evt}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={checked}
                              onChange={() => handleToggleEvent(evt)}
                              size="small"
                              sx={{
                                color: '#ccc',
                                '&.Mui-checked': { color: '#E53935' }
                              }}
                            />
                          }
                          label={
                            <Typography sx={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>
                              {evt}
                            </Typography>
                          }
                        />
                      </Grid>
                    );
                  })}
                </Grid>
              </Paper>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setFormModalOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} sx={{ bgcolor: '#E53935', '&:hover': { bgcolor: '#C62828' } }}>
            Register endpoint
          </Button>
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

export default Webhooks;
