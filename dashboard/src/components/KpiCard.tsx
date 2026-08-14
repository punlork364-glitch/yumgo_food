// src/components/KpiCard.tsx
import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';

interface KpiCardProps {
  label: string;
  value: string | number;
}

const KpiCard: React.FC<KpiCardProps> = ({ label, value }) => (
  <Card sx={{ backgroundColor: 'var(--bg-card)', boxShadow: 3, borderRadius: 2 }}>
    <CardContent>
      <Typography variant="subtitle2" color="textSecondary" gutterBottom>
        {label}
      </Typography>
      <Typography variant="h5" color="textPrimary">
        {value}
      </Typography>
    </CardContent>
  </Card>
);

export default KpiCard;
