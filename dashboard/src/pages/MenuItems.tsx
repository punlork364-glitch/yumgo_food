import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Checkbox, Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert } from '@mui/material';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import * as XLSX from 'xlsx';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import DataTable, { TableColumn } from '../components/DataTable';
import SearchBar from '../components/SearchBar';
import PaginationControls from '../components/PaginationControls';
import ModalForm, { FormField } from '../components/ModalForm';
import StatusBadge from '../components/StatusBadge';
import { fetchMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, fetchCategories } from '../services/menuService';

interface MenuItemRow {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  available: boolean;
}

const MenuItems: React.FC = () => {
  const [items, setItems] = useState<MenuItemRow[]>([]);
  const [filtered, setFiltered] = useState<MenuItemRow[]>([]);
  const [categories, setCategories] = useState<{ id: string; label: string }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItemRow | null>(null);

  // Snackbar for feedback
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
  const showSnack = (msg: string, severity: 'success' | 'error' = 'success') => {
    setSnack({ open: true, message: msg, severity });
    setTimeout(() => setSnack({ open: false, message: '', severity: 'success' }), 4000);
  };
  // Load data on mount
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [menu, cats] = await Promise.all([fetchMenuItems(), fetchCategories()]);
      setItems(menu);
      setCategories(cats);
      setLoading(false);
    };
    load();
  }, []);

  // Apply search & filter
  useEffect(() => {
    let data = items;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      data = data.filter(i => i.name.toLowerCase().includes(term) || i.category.toLowerCase().includes(term));
    }
    if (categoryFilter) {
      data = data.filter(i => i.category === categoryFilter);
    }
    setFiltered(data);
    setPage(1); // reset to first page when filters change
  }, [items, searchTerm, categoryFilter]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  const handleAdd = async (data: Record<string, any>) => {
    const newItem = await createMenuItem({
      name: data.name,
      category: data.category,
      price: Number(data.price),
      image: data.image,
      available: data.available === 'true' || data.available === true,
    });
    setItems(prev => [newItem, ...prev]);
  };

  const handleUpdate = async (id: string, data: Record<string, any>) => {
    const updated = await updateMenuItem(id, {
      name: data.name,
      category: data.category,
      price: Number(data.price),
      image: data.image,
      available: data.available === 'true' || data.available === true,
    });
    setItems(prev => prev.map(it => (it.id === id ? updated : it)));
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      await deleteMenuItem(id);
      setItems(prev => prev.filter(it => it.id !== id));
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };
  const openEditModal = (item: MenuItemRow) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  // Selection handlers
  const handleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allIds = paginated.map(i => i.id);
      setSelectedIds(allIds);
    } else {
      setSelectedIds([]);
    }
  };

  const [bulkDeleting, setBulkDeleting] = useState(false);

  const handleBulkDeleteConfirm = async () => {
    setBulkDeleting(true);
    try {
      // Delete each selected item individually
      for (const id of selectedIds) {
        try {
          await deleteMenuItem(id);
        } catch (err: any) {
          showSnack(`Failed to delete item ${id}: ${err.message || err}`, 'error');
        }
      }
      // Refresh list from server
      const refreshed = await fetchMenuItems();
      setItems(refreshed);
      setSelectedIds([]);
      showSnack('Selected items deleted successfully.', 'success');
    } catch (err: any) {
      showSnack(err.message || 'Failed to delete selected items.', 'error');
    } finally {
      setBulkDeleting(false);
      setBulkDeleteOpen(false);
    }
  };

  const handleExportExcel = () => {
    try {
      const exportData = items.map(({ name, category, price, image, available }) => ({
        name,
        category,
        price,
        image,
        available,
      }));
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'MenuItems');
      XLSX.writeFile(workbook, 'menu_items_export.xlsx');
    } catch (e: any) {
      alert('Failed to export menu items: ' + e.message);
    }
  };

  const handleImportExcel = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const parsed: any[] = XLSX.utils.sheet_to_json(worksheet);
        if (!Array.isArray(parsed) || parsed.length === 0) {
          throw new Error('Import file is empty or missing data rows.');
        }

        const getProp = (row: any, ...aliases: string[]) => {
          const keys = Object.keys(row);
          for (const alias of aliases) {
            const key = keys.find(k => k.trim().toLowerCase() === alias.toLowerCase());
            if (key && row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') {
              return row[key];
            }
          }
          return undefined;
        };

        setLoading(true);
        let successCount = 0;
        let failCount = 0;
        const newItems: MenuItemRow[] = [];

        for (const item of parsed) {
          const name = getProp(item, 'name', 'Item Name', 'Title', 'Product');
          const category = getProp(item, 'category', 'Category', 'Category Name') || 'General';
          const rawPrice = getProp(item, 'price', 'Price', 'Price ($)', 'Cost');
          const image = getProp(item, 'image', 'Image', 'Image URL', 'ImageUrl') || '';
          const availableVal = getProp(item, 'available', 'Available', 'Status');

          if (!name) {
            failCount++;
            continue;
          }

          const priceNum = typeof rawPrice === 'number'
            ? rawPrice
            : parseFloat(String(rawPrice || '0').replace(/[^0-9.]/g, '')) || 0;

          try {
            const newItem = await createMenuItem({
              name: String(name).trim(),
              category: String(category).trim(),
              price: priceNum,
              image: String(image).trim(),
              available: availableVal !== false && String(availableVal).toLowerCase() !== 'false' && String(availableVal).toLowerCase() !== 'no',
            });
            newItems.push(newItem);
            successCount++;
          } catch (err) {
            console.error('Failed to import item row:', item, err);
            failCount++;
          }
        }
        setItems(prev => [...newItems, ...prev]);
        alert(`Import complete! Success: ${successCount}${failCount > 0 ? `, Failed: ${failCount}` : ''}`);
      } catch (err: any) {
        alert('Failed to import menu items: ' + err.message);
      } finally {
        setLoading(false);
        event.target.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const formFields: FormField[] = [
    { name: 'name', label: 'Name', type: 'text' },
    {
      name: 'category',
      label: 'Category',
      type: 'select',
      options: categories.map(c => ({ label: c.label, value: c.id })),
    },
    { name: 'price', label: 'Price', type: 'number' },
    { name: 'image', label: 'Image', type: 'file' },
    {
      name: 'available',
      label: 'Available',
      type: 'select',
      options: [
        { label: 'Yes', value: true },
        { label: 'No', value: false },
      ],
    },
  ];

  const handleSubmit = (data: Record<string, any>) => {
    if (editingItem) {
      handleUpdate(editingItem.id, data);
    } else {
      handleAdd(data);
    }
  };

  const checkboxColumn = {
    header: (
      <Checkbox
        indeterminate={selectedIds.length > 0 && selectedIds.length < paginated.length}
        checked={paginated.length > 0 && selectedIds.length === paginated.length}
        onChange={handleSelectAll}
        aria-label="select all items"
      />
    ),
    accessor: (row: MenuItemRow) => (
      <Checkbox
        checked={selectedIds.includes(row.id)}
        onChange={() => handleSelect(row.id)}
        aria-label={`select item ${row.id}`}
      />
    ),
  };

  const columns: TableColumn<MenuItemRow>[] = [
    checkboxColumn,
    {
      header: 'Image',
      accessor: (row) => (
        <img src={row.image} alt={row.name} style={{ width: 60, height: 40, objectFit: 'cover' }} />
      ),
    },
    { header: 'Name', accessor: 'name' },
    { header: 'Category', accessor: 'category' },
    { header: 'Price', accessor: (row) => `$${row.price.toFixed(2)}` },
    { header: 'Status', accessor: (row) => <StatusBadge available={row.available} /> },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } }}>
      <Typography variant="h4" gutterBottom>
        Menu Items Management
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <SearchBar placeholder="Search items..." onSearch={setSearchTerm} />
        <Box sx={{ minWidth: 150 }}>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '4px', borderColor: '#ccc' }}
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, ml: { xs: 0, sm: 'auto' } }}>
            <Button
              variant="contained"
              color="secondary"
              disabled={selectedIds.length === 0 || bulkDeleting}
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
            startIcon={<FileUploadIcon />}
            onClick={handleExportExcel}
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
            Export Excel
          </Button>
          <Dialog open={bulkDeleteOpen} onClose={() => setBulkDeleteOpen(false)}>
            <DialogTitle>Delete Selected Items?</DialogTitle>
            <DialogContent>
              Are you sure you want to delete {selectedIds.length} selected item{selectedIds.length !== 1 ? 's' : ''}? This action cannot be undone.
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setBulkDeleteOpen(false)}>Cancel</Button>
              <Button onClick={handleBulkDeleteConfirm} color="error">Delete</Button>
            </DialogActions>
          </Dialog>
          {/* Snackbar for messages */}
          <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
            <Alert severity={snack.severity} onClose={() => setSnack(prev => ({ ...prev, open: false }))} sx={{ borderRadius: '10px' }}>
              {snack.message}
            </Alert>
          </Snackbar>          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            component="label"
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
            Import Excel
            <input
              type="file"
              accept=".xlsx, .xls"
              hidden
              onChange={handleImportExcel}
            />
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={openAddModal}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '8px',
              py: 0.8,
              px: 2,
            }}
          >
            Add Menu Item
          </Button>
        </Box>
      </Box>
      <DataTable
        rows={paginated}
        columns={columns}
        loading={loading}
        onEdit={(id) => {
          const item = items.find(i => i.id === id);
          if (item) openEditModal(item);
        }}
        onDelete={handleDelete}
      />
      <PaginationControls page={page} totalPages={totalPages} onPageChange={setPage} />

      <ModalForm
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
        fields={formFields}
        initialData={editingItem ?? undefined}
        onSubmit={handleSubmit}
      />
    </Box>
  );
};

export default MenuItems;
