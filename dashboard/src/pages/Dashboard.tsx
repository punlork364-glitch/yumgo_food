// src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { Grid, Box, Typography } from '@mui/material'; // Assuming MUI is used for layout; otherwise replace with plain divs.
import { fetchKPIStats, fetchRevenueSeries, fetchOrdersTrend, fetchCategorySales, fetchPaymentMethodStats, fetchRecentOrders, fetchRecentPayments, KPIStats, TimeSeriesPoint, CategorySales, PaymentMethodStat, OrderRecord, PaymentRecord } from '../services/dashboardService';
import KpiCard from '../components/KpiCard';
import DataTable, { TableColumn } from '../components/DataTable';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';

const primaryColors = ['#E53935', '#FF7043', '#FFB74D', '#1E1E2F', '#4CAF50']; // brand palette for charts

const Dashboard: React.FC = () => {
  const [kpi, setKpi] = useState<KPIStats | null>(null);
  const [revenueSeries, setRevenueSeries] = useState<TimeSeriesPoint[]>([]);
  const [ordersTrend, setOrdersTrend] = useState<TimeSeriesPoint[]>([]);
  const [categorySales, setCategorySales] = useState<CategorySales[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodStat[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>([]);
  const [recentPayments, setRecentPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [k, rev, ord, cat, pay, ords, pays] = await Promise.all([
          fetchKPIStats(),
          fetchRevenueSeries(),
          fetchOrdersTrend(),
          fetchCategorySales(),
          fetchPaymentMethodStats(),
          fetchRecentOrders(),
          fetchRecentPayments(),
        ]);
        setKpi(k);
        setRevenueSeries(rev);
        setOrdersTrend(ord);
        setCategorySales(cat);
        setPaymentMethods(pay);
        setRecentOrders(ords);
        setRecentPayments(pays);
      } catch (e) {
        console.error('Failed to fetch dashboard data', e);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  if (loading) {
    return <LoadingState message="Loading dashboard..." />;
  }

  if (!kpi) {
    return <EmptyState message="No dashboard data available." />;
  }

  const kpiCards = [
    { label: 'Total Revenue', value: `$${kpi.totalRevenue.toLocaleString()}` },
    { label: 'Total Orders', value: kpi.totalOrders },
    { label: 'Total Customers', value: kpi.totalCustomers },
    { label: 'Pending Orders', value: kpi.pendingOrders },
    { label: 'Refund Amount', value: `$${kpi.totalRefunds.toLocaleString()}` },
  ];

  // DataTable column definitions – simple example
  const orderColumns: TableColumn<OrderRecord>[] = [
    { header: 'Order ID', accessor: 'id' },
    { header: 'Customer', accessor: 'customerName' },
    { header: 'Total', accessor: (row: OrderRecord) => `$${row.total}` },
    { header: 'Status', accessor: 'status' },
    { header: 'Created', accessor: (row: OrderRecord) => new Date(row.createdAt).toLocaleDateString() },
  ];

  const paymentColumns: TableColumn<PaymentRecord>[] = [
    { header: 'Payment ID', accessor: 'id' },
    { header: 'Order ID', accessor: 'orderId' },
    { header: 'Amount', accessor: (row: PaymentRecord) => `$${row.amount}` },
    { header: 'Method', accessor: 'method' },
    { header: 'Status', accessor: 'status' },
    { header: 'Created', accessor: (row: PaymentRecord) => new Date(row.createdAt).toLocaleDateString() },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, ml: { xs: 0, md: '240px' } /* offset for sidebar */ }}>
      <Typography variant="h4" gutterBottom>
        Dashboard Overview
      </Typography>

      {/* KPI Grid */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {kpiCards.map((card, idx) => (
          <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }} key={idx}>
            <KpiCard label={card.label} value={card.value} />
          </Grid>
        ))}
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={4} sx={{ mb: 4 }}>
        {/* Revenue Line Chart */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" gutterBottom>
            Revenue Overview
          </Typography>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={revenueSeries}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke={primaryColors[0]} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Grid>
        {/* Orders Bar Chart */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" gutterBottom>
            Orders Trend
          </Typography>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={ordersTrend}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill={primaryColors[1]} />
            </BarChart>
          </ResponsiveContainer>
        </Grid>
        {/* Category Sales Donut */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" gutterBottom>
            Sales by Category
          </Typography>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={categorySales} dataKey="sales" nameKey="category" innerRadius={60} outerRadius={80} label>
                {categorySales.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={primaryColors[index % primaryColors.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Grid>
        {/* Payment Methods Pie */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" gutterBottom>
            Payment Method Distribution
          </Typography>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={paymentMethods} dataKey="amount" nameKey="method" innerRadius={60} outerRadius={80} label>
                {paymentMethods.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={primaryColors[index % primaryColors.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Grid>
      </Grid>

      {/* Recent Activity Tables */}
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" gutterBottom>
            Recent Orders
          </Typography>
          <DataTable columns={orderColumns} rows={recentOrders} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" gutterBottom>
            Recent Payments
          </Typography>
          <DataTable columns={paymentColumns} rows={recentPayments} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
