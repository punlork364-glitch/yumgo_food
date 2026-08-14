// src/pages/Placeholders.tsx
import React from 'react';
import { Box, Typography, Paper, Button } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AssignmentReturnIcon from '@mui/icons-material/AssignmentReturn';
import HubIcon from '@mui/icons-material/Hub';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

interface BasePlaceholderProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const BasePlaceholder: React.FC<BasePlaceholderProps> = ({ title, description, icon }) => {
  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' }, minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Paper
        elevation={0}
        sx={{
          p: 6,
          maxWidth: 600,
          textAlign: 'center',
          borderRadius: 3,
          backgroundColor: '#FFFFFF',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        }}
      >
        <Box
          sx={{
            display: 'inline-flex',
            p: 2,
            borderRadius: '50%',
            backgroundColor: 'rgba(229, 57, 53, 0.08)',
            color: 'primary.main',
            mb: 3,
          }}
        >
          {icon}
        </Box>
        <Typography variant="h4" sx={{ fontWeight: '700' }} color="text.primary" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 450, mx: 'auto' }}>
          {description}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'none',
            px: 4,
            py: 1,
            borderRadius: 2,
            fontWeight: '600',
          }}
        >
          Initialize Feature
        </Button>
      </Paper>
    </Box>
  );
};

export const OrdersPlaceholder: React.FC = () => {
  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        ml: { xs: 0, md: '240px' },
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
        animation: 'fadeIn 0.6s ease-out',
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(10px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      {/* Soft floating blurred shapes in background */}
      <Box
        sx={{
          position: 'absolute',
          top: '10%',
          left: '15%',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'rgba(244, 67, 54, 0.04)',
          filter: 'blur(60px)',
          zIndex: 0,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '10%',
          right: '15%',
          width: 350,
          height: 350,
          borderRadius: '50%',
          background: 'rgba(211, 47, 47, 0.05)',
          filter: 'blur(80px)',
          zIndex: 0,
        }}
      />

      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 560, // Width 520-600px
          p: { xs: 4, sm: 6 }, // Padding 40-48px
          textAlign: 'center',
          borderRadius: '20px',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.08)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          '&:hover': {
            transform: 'translateY(-6px)',
            boxShadow: '0 25px 70px rgba(0, 0, 0, 0.12)',
          },
        }}
      >
        {/* Shopping Cart Icon inside a 72px circular red container with glow */}
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #F44336, #D32F2F)',
            color: '#FFFFFF',
            mb: 4,
            boxShadow: '0 8px 24px rgba(229, 57, 53, 0.3)',
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: '50%',
              boxShadow: '0 0 20px 6px rgba(229, 57, 53, 0.2)',
              pointerEvents: 'none',
            },
          }}
        >
          <ShoppingCartIcon sx={{ fontSize: 32 }} />
        </Box>

        {/* Title */}
        <Typography
          variant="h3"
          sx={{
            fontSize: '40px',
            fontWeight: 700,
            color: '#111827',
            mb: 2,
            fontFamily: '"Poppins", "Inter", sans-serif',
            letterSpacing: '-0.5px',
          }}
        >
          Orders Management
        </Typography>

        {/* Description */}
        <Typography
          variant="body1"
          sx={{
            fontSize: '18px',
            color: '#6B7280',
            lineHeight: 1.7,
            mb: 5,
            maxWidth: 460,
            mx: 'auto',
            fontFamily: '"Inter", sans-serif',
          }}
        >
          Track real-time orders, manage kitchen tickets, and monitor delivery status from one place.
        </Typography>

        {/* Action Button */}
        <Button
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          sx={{
            background: 'linear-gradient(135deg, #F44336, #D32F2F)',
            color: '#FFFFFF',
            height: '52px',
            px: '32px',
            borderRadius: '9999px',
            fontWeight: 600,
            fontSize: '16px',
            textTransform: 'none',
            boxShadow: '0 4px 14px rgba(229, 57, 53, 0.3)',
            transition: 'all 0.3s ease',
            '&:hover': {
              background: 'linear-gradient(135deg, #E53935, #C62828)',
              transform: 'translateY(-2px)',
              boxShadow: '0 6px 20px rgba(229, 57, 53, 0.4)',
            },
          }}
        >
          Initialize Feature
        </Button>
      </Paper>
    </Box>
  );
};

export const CustomersPlaceholder: React.FC = () => (
  <BasePlaceholder
    title="Customers Directory"
    description="Manage your diner database, review customer purchase frequency, feedback, and lifetime value analytics."
    icon={<PeopleIcon sx={{ fontSize: 40 }} />}
  />
);

export const PaymentsPlaceholder: React.FC = () => (
  <BasePlaceholder
    title="Payment Transactions"
    description="Monitor incoming payment methods, authorize card settlements, and check transaction status history."
    icon={<PaymentIcon sx={{ fontSize: 40 }} />}
  />
);

export const ReceiptsPlaceholder: React.FC = () => (
  <BasePlaceholder
    title="Digital Receipts"
    description="Access tax invoice logs, print historical customer receipts, and email transaction breakdowns."
    icon={<ReceiptIcon sx={{ fontSize: 40 }} />}
  />
);

export const RefundsPlaceholder: React.FC = () => (
  <BasePlaceholder
    title="Refunds & Returns"
    description="Issue order voids, handle refund approvals, and view returns history and ledger updates."
    icon={<AssignmentReturnIcon sx={{ fontSize: 40 }} />}
  />
);

export const WebhooksPlaceholder: React.FC = () => (
  <BasePlaceholder
    title="Webhook Integrations"
    description="Configure event destinations, payload deliveries, and subscribe to order status updates."
    icon={<HubIcon sx={{ fontSize: 40 }} />}
  />
);

export const AuditLogsPlaceholder: React.FC = () => (
  <BasePlaceholder
    title="System Audit Logs"
    description="Verify administrator operations, database query records, security logs, and configuration history."
    icon={<ReceiptLongIcon sx={{ fontSize: 40 }} />}
  />
);
