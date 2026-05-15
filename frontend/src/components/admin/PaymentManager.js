import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Grid,
  Chip,
  TextField,
  CircularProgress,
  Alert,
} from '@mui/material';
import api, { endpoints } from '../../services/api';

const PaymentManager = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    total_revenue: 0,
    total_payments: 0,
    successful_payments: 0,
    failed_payments: 0,
  });

  useEffect(() => {
    fetchPayments();
    fetchStats();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(endpoints.adminPayments);
      setPayments(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching payments:', err);
      setError(err.response?.data?.error || 'Failed to fetch payments');
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get(endpoints.adminPaymentStats);
      if (response?.data) {
        setStats({
          total_revenue: response.data.total_revenue || 0,
          total_payments: response.data.total_payments || 0,
          successful_payments: response.data.successful_payments || 0,
          failed_payments: response.data.failed_payments || 0
        });
      }
    } catch (err) {
      console.error('Error fetching payment stats:', err);
      // Keep the default stats if there's an error
    }
  };

  const getStatusColor = (status) => {
    switch (status.toUpperCase()) {
      case 'SUCCESS':
        return 'success';
      case 'PENDING':
        return 'warning';
      case 'FAILED':
        return 'error';
      default:
        return 'default';
    }
  };

  const getCustomerName = (order) => {
    if (!order || !order.user) return 'N/A';
    const { first_name, last_name, username } = order.user;
    if (first_name || last_name) {
      return `${first_name} ${last_name}`.trim();
    }
    return username;
  };

  const filteredPayments = payments.filter(payment => {
    if (!payment) return false;
    const searchLower = searchTerm.toLowerCase();
    return (
      (payment.order?.user?.username || '').toLowerCase().includes(searchLower) ||
      (payment.razorpay_order_id || '').toLowerCase().includes(searchLower) ||
      (payment.status || '').toLowerCase().includes(searchLower) ||
      (getCustomerName(payment.order) || '').toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Payment Management
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary" gutterBottom>
              Total Revenue
            </Typography>
            <Typography variant="h4" color="primary">
              ₹{stats.total_revenue.toFixed(2)}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary" gutterBottom>
              Total Payments
            </Typography>
            <Typography variant="h4">
              {stats.total_payments}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary" gutterBottom>
              Successful Payments
            </Typography>
            <Typography variant="h4" color="success.main">
              {stats.successful_payments}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary" gutterBottom>
              Failed Payments
            </Typography>
            <Typography variant="h4" color="error.main">
              {stats.failed_payments}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <TextField
        fullWidth
        variant="outlined"
        placeholder="Search payments..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Payment ID</TableCell>
              <TableCell>Order ID</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPayments.length > 0 ? (
              filteredPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{payment.razorpay_payment_id || payment.razorpay_order_id || 'N/A'}</TableCell>
                  <TableCell>#{payment.order?.id || 'N/A'}</TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                        {getCustomerName(payment.order)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        @{payment.order?.user?.username || 'N/A'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>₹{Number(payment.amount || 0).toFixed(2)}</TableCell>
                  <TableCell>
                    <Chip
                      label={payment.status || 'N/A'}
                      color={getStatusColor(payment.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {payment.created_at ? new Date(payment.created_at).toLocaleString() : 'N/A'}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  {error ? 'Error loading payments' : 'No payments found'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default PaymentManager; 