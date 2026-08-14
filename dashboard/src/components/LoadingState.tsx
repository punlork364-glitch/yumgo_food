// src/components/LoadingState.tsx
import React from 'react';
import { CircularProgress, Box } from '@mui/material';

interface LoadingStateProps {
  message?: string;
}

const LoadingState: React.FC<LoadingStateProps> = ({ message = 'Loading...' }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
    <CircularProgress />
    <Box sx={{ mt: 2 }}>{message}</Box>
  </Box>
);

export default LoadingState;
