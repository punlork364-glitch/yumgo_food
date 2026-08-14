// src/components/StatusBadge.tsx
import React from 'react';
import { Chip } from '@mui/material';

export interface StatusBadgeProps {
  available: boolean;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ available }) => {
  return (
    <Chip
      label={available ? 'Available' : 'Out of Stock'}
      color={available ? 'success' : 'default'}
      size="small"
    />
  );
};

export default StatusBadge;
