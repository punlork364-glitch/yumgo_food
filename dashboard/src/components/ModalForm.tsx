// src/components/ModalForm.tsx
import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem as MuiMenuItem,
  Box,
  Typography,
} from '@mui/material';

export interface FormField {
  name: string;
  label: string;
  type?: string; // "text", "number", "select", "file" etc.
  options?: { label: string; value: any }[]; // for select
  defaultValue?: any;
}

interface ModalFormProps {
  open: boolean;
  onClose: () => void;
  title: string;
  fields: FormField[];
  initialData?: Record<string, any>;
  onSubmit: (data: Record<string, any>) => void;
}

const ModalForm: React.FC<ModalFormProps> = ({ open, onClose, title, fields, initialData = {}, onSubmit }) => {
  const [formData, setFormData] = useState<Record<string, any>>(initialData);

  const handleChange = (name: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = fields.find(f => f.name === name)?.type === 'number' ? Number(e.target.value) : e.target.value;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [name]: e.target.value }));
  };

  const handleSubmit = () => {
    onSubmit(formData);
    onClose();
  };

  // Reset form only when the modal opens — avoid dependency on `initialData`
  // object reference which changes on every render and causes an infinite loop.
  const initialDataKey = JSON.stringify(initialData);
  React.useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      setFormData(initialData);
    }
    // `initialDataKey` is a stable serialised snapshot used to detect real content changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialDataKey]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers>
        {fields.map(field => {
          const { name, label, type = 'text', options, defaultValue } = field;
          const value = formData[name] ?? defaultValue ?? '';

          if (type === 'select' && options) {
            return (
              <TextField
                key={name}
                select
                label={label}
                value={value}
                onChange={handleSelectChange(name)}
                fullWidth
                margin="normal"
              >
                {options.map(opt => (
                  <MuiMenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MuiMenuItem>
                ))}
              </TextField>
            );
          }

          if (type === 'file') {
            return (
              <Box key={name} sx={{ my: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                  {label}
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  {value && (
                    <img
                      src={value}
                      alt="Preview"
                      style={{ width: 60, height: 60, borderRadius: 4, objectFit: 'cover', border: '1px solid #ccc' }}
                    />
                  )}
                  <Button
                    variant="outlined"
                    component="label"
                    sx={{ textTransform: 'none' }}
                  >
                    Upload Image File
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            if (event.target?.result) {
                              setFormData(prev => ({ ...prev, [name]: event.target!.result }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </Button>
                  {value && (
                    <Button
                      variant="text"
                      color="error"
                      sx={{ textTransform: 'none' }}
                      onClick={() => setFormData(prev => ({ ...prev, [name]: '' }))}
                    >
                      Clear
                    </Button>
                  )}
                </Box>
                <TextField
                  label="Or enter Image URL manually"
                  value={value}
                  onChange={handleChange(name)}
                  fullWidth
                  margin="dense"
                  size="small"
                />
              </Box>
            );
          }

          return (
            <TextField
              key={name}
              label={label}
              type={type}
              value={value}
              onChange={handleChange(name)}
              fullWidth
              margin="normal"
            />
          );
        })}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ModalForm;
