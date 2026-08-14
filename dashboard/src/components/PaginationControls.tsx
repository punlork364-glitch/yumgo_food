// src/components/PaginationControls.tsx
import React from 'react';
import { IconButton, Box } from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

interface PaginationControlsProps {
  page: number; // 1‑based
  totalPages: number;
  onPageChange: (newPage: number) => void;
}

const PaginationControls: React.FC<PaginationControlsProps> = ({ page, totalPages, onPageChange }) => {
  const handlePrev = () => {
    if (page > 1) onPageChange(page - 1);
  };
  const handleNext = () => {
    if (page < totalPages) onPageChange(page + 1);
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 2 }}>
      <IconButton onClick={handlePrev} disabled={page <= 1} size="small" aria-label="previous page">
        <ArrowBackIosIcon fontSize="small" />
      </IconButton>
      <Box sx={{ mx: 2 }}>Page {page} of {totalPages}</Box>
      <IconButton onClick={handleNext} disabled={page >= totalPages} size="small" aria-label="next page">
        <ArrowForwardIosIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};

export default PaginationControls;
