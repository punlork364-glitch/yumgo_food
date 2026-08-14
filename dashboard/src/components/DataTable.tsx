// src/components/DataTable.tsx
import React from 'react';
import {
  Table as MuiTable,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

export type TableColumn<T> = {
  header: React.ReactNode;
  accessor: ((row: T) => React.ReactNode) | keyof T;
};

type DataTableProps<T extends { id: string }> = {
  rows: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
};

function renderCell<T>(row: T, accessor: ((row: T) => React.ReactNode) | keyof T) {
  if (typeof accessor === 'function') {
    return accessor(row);
  }
  // @ts-ignore – dynamic key access
  return (row as any)[accessor];
}

const DataTable = <T extends { id: string }>({ rows, columns, loading, onEdit, onDelete }: DataTableProps<T>) => {
  return (
    <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
      <MuiTable stickyHeader>
        <TableHead>
          <TableRow>
            {columns.map((col, idx) => (
              <TableCell key={idx}>{col.header}</TableCell>
            ))}
            {(onEdit || onDelete) && <TableCell>Actions</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={columns.length + 1}>Loading...</TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length + 1}>No data available.</TableCell>
            </TableRow>
          ) : (
            rows.map(row => (
              <TableRow key={row.id} hover>
                {columns.map((col, idx) => (
                  <TableCell key={idx}>{renderCell(row, col.accessor)}</TableCell>
                ))}
                {(onEdit || onDelete) && (
                  <TableCell>
                    {onEdit && (
                      <IconButton size="small" onClick={() => onEdit(row.id)} aria-label="edit">
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                    {onDelete && (
                      <IconButton size="small" onClick={() => onDelete(row.id)} aria-label="delete">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </MuiTable>
    </TableContainer>
  );
};

export default DataTable;
