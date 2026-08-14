// src/components/EmptyState.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';

interface EmptyStateProps {
  message?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ message = 'No data available.' }) => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
  <Typography variant="subtitle1" color="textSecondary">
    {message}
  </Typography>
</Box>
);

export default EmptyState;
