// src/pages/CategoriesList.tsx
import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Switch, FormControlLabel, IconButton,
  Chip, Tooltip, Alert, Snackbar, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Avatar,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CategoryIcon from '@mui/icons-material/Category';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { apiGet, apiPost, apiPut, apiDelete } from '../api/client';

type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_popular: boolean;
  created_at?: string;
};

type FormState = {
  name: string;
  description: string;
  image_url: string;
  is_popular: boolean;
};

const emptyForm: FormState = {
  name: '',
  description: '',
  image_url: '',
  is_popular: false,
};

const CategoriesList: React.FC = () => {
  const [data, setData] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  // Delete confirm dialog
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Snackbar
  const [snack, setSnack] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success',
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const result = await apiGet('/categories/');
      setData(result ?? []);
    } catch (e: any) {
      showSnack(e.message || 'Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnack({ open: true, message, severity });
  };

  const handleExportJSON = () => {
    try {
      const exportData = data.map(({ name, description, image_url, is_popular }) => ({
        name,
        description,
        image_url,
        is_popular,
      }));
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'categories_export.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showSnack('Categories exported successfully');
    } catch (e: any) {
      showSnack('Failed to export categories: ' + e.message, 'error');
    }
  };

  const handleImportJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);

        if (!Array.isArray(parsed)) {
          throw new Error('Import data must be a JSON array of categories.');
        }

        setLoading(true);
        let successCount = 0;
        let failCount = 0;

        for (const item of parsed) {
          if (!item.name || typeof item.name !== 'string') {
            failCount++;
            continue;
          }

          try {
            await apiPost('/categories/', {
              name: item.name,
              description: item.description || undefined,
              image_url: item.image_url || undefined,
              is_popular: !!item.is_popular,
            });
            successCount++;
          } catch {
            failCount++;
          }
        }

        showSnack(
          `Import complete! Success: ${successCount}${failCount > 0 ? `, Failed: ${failCount}` : ''}`
        );
        await fetchCategories();
      } catch (err: any) {
        showSnack('Failed to import categories: ' + err.message, 'error');
      } finally {
        setLoading(false);
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleAdd = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setFormErrors({});
    setDialogOpen(true);
  };

  const handleEdit = (cat: Category) => {
    setEditTarget(cat);
    setForm({
      name: cat.name,
      description: cat.description ?? '',
      image_url: cat.image_url ?? '',
      is_popular: cat.is_popular,
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        image_url: form.image_url.trim() || undefined,
        is_popular: form.is_popular,
      };

      if (editTarget) {
        await apiPut(`/categories/${editTarget.id}`, payload);
        showSnack('Category updated successfully');
      } else {
        await apiPost('/categories/', payload);
        showSnack('Category created successfully');
      }
      setDialogOpen(false);
      await fetchCategories();
    } catch (e: any) {
      showSnack(e.message || 'Failed to save category', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (cat: Category) => {
    setDeleteTarget(cat);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiDelete(`/categories/${deleteTarget.id}`);
      showSnack('Category deleted');
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      await fetchCategories();
    } catch (e: any) {
      showSnack(e.message || 'Failed to delete category', 'error');
    } finally {
      setSaving(false);
    }
  };

  const cellHeaderSx = {
    fontWeight: 700,
    color: '#555',
    fontSize: '0.78rem',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } }}>

      {/* Header bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#E53935', width: 44, height: 44 }}>
            <CategoryIcon />
          </Avatar>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>Categories</Typography>
            <Typography variant="body2" color="text.secondary">{data.length} categories total</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<FileUploadIcon />}
            component="label"
            sx={{
              color: '#555',
              borderColor: '#ccc',
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 600,
              px: 2,
              '&:hover': { borderColor: '#999', bgcolor: '#f5f5f5' },
            }}
          >
            Import JSON
            <input
              type="file"
              accept=".json"
              hidden
              onChange={handleImportJSON}
            />
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExportJSON}
            sx={{
              color: '#555',
              borderColor: '#ccc',
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 600,
              px: 2,
              '&:hover': { borderColor: '#999', bgcolor: '#f5f5f5' },
            }}
          >
            Export JSON
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            sx={{
              bgcolor: '#E53935',
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 600,
              px: 2.5,
              '&:hover': { bgcolor: '#C62828' },
            }}
          >
            Add Category
          </Button>
        </Box>
      </Box>

      {/* Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#E53935' }} />
        </Box>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ border: '1px solid #eee', borderRadius: '12px', overflow: 'hidden' }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#FAFAFA' }}>
                <TableCell sx={cellHeaderSx}>Name</TableCell>
                <TableCell sx={cellHeaderSx}>Slug</TableCell>
                <TableCell sx={cellHeaderSx}>Description</TableCell>
                <TableCell sx={cellHeaderSx}>Popular</TableCell>
                <TableCell align="right" sx={cellHeaderSx}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: '#999' }}>
                    No categories yet. Click "Add Category" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((cat) => {
                  const isWebUrl = cat.image_url && (cat.image_url.startsWith('http://') || cat.image_url.startsWith('https://'));

                  return (
                    <TableRow key={cat.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                      {/* Name */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          {isWebUrl ? (
                            <Avatar
                              src={cat.image_url}
                              variant="rounded"
                              sx={{ width: 36, height: 36, borderRadius: '8px' }}
                            />
                          ) : cat.image_url ? (
                            <Avatar
                              variant="rounded"
                              sx={{
                                width: 36,
                                height: 36,
                                bgcolor: '#FFF3F3',
                                color: '#E53935',
                                borderRadius: '8px',
                                fontSize: '1.1rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {cat.image_url}
                            </Avatar>
                          ) : (
                            <Avatar
                              variant="rounded"
                              sx={{ width: 36, height: 36, bgcolor: '#FFF3F3', color: '#E53935', borderRadius: '8px', fontSize: '1rem' }}
                            >
                              {cat.name.charAt(0).toUpperCase()}
                            </Avatar>
                          )}
                          <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{cat.name}</Typography>
                        </Box>
                      </TableCell>
                    {/* Slug */}
                    <TableCell>
                      <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', fontFamily: 'monospace' }}>
                        {cat.slug}
                      </Typography>
                    </TableCell>
                    {/* Description */}
                    <TableCell>
                      <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {cat.description || '—'}
                      </Typography>
                    </TableCell>
                    {/* Popular */}
                    <TableCell>
                      <Chip
                        label={cat.is_popular ? 'Popular' : 'Normal'}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          bgcolor: cat.is_popular ? '#FFF3E0' : '#F5F5F5',
                          color: cat.is_popular ? '#E65100' : '#666',
                          border: `1px solid ${cat.is_popular ? '#FFCC80' : '#E0E0E0'}`,
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleEdit(cat)} sx={{ color: '#1976D2', mr: 0.5 }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDeleteClick(cat)} sx={{ color: '#E53935' }}>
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
      )}

      {/* ── Add / Edit Dialog ── */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem', pb: 1 }}>
          {editTarget ? 'Edit Category' : 'Add New Category'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <TextField
              label="Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={!!formErrors.name}
              helperText={formErrors.name}
              fullWidth
              size="small"
            />
            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              fullWidth
              size="small"
              multiline
              rows={3}
            />
            <TextField
              label="Icon (Emoji) or Image URL"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              fullWidth
              size="small"
              placeholder="e.g. 🍳, 🍕 or https://example.com/image.jpg"
              helperText="Enter any emoji (e.g. 🍳, 🍕) or an image URL"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={form.is_popular}
                  onChange={(e) => setForm({ ...form, is_popular: e.target.checked })}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#E53935' },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#E53935' },
                  }}
                />
              }
              label={<Typography sx={{ fontSize: '0.9rem', fontWeight: 500 }}>Mark as Popular</Typography>}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ textTransform: 'none', color: '#666' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{
              bgcolor: '#E53935', textTransform: 'none', fontWeight: 600,
              borderRadius: '8px', px: 3,
              '&:hover': { bgcolor: '#C62828' },
            }}
          >
            {saving ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : editTarget ? 'Save Changes' : 'Create Category'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Delete Confirm Dialog ── */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Category</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 1 }}>
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} sx={{ textTransform: 'none', color: '#666' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleDeleteConfirm}
            disabled={saving}
            sx={{
              bgcolor: '#E53935', textTransform: 'none', fontWeight: 600,
              borderRadius: '8px',
              '&:hover': { bgcolor: '#C62828' },
            }}
          >
            {saving ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snack.severity}
          onClose={() => setSnack({ ...snack, open: false })}
          sx={{ borderRadius: '10px' }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CategoriesList;
