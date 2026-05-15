import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Container,
  Paper,
  Typography,
  Grid,
  Box,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Tabs,
  Tab,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Receipt as ReceiptIcon,
  Settings as SettingsIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

// Custom Tab Panel Component
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`account-tabpanel-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const Account = () => {
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate();
  const [orders] = useState([
    // Temporary mock data - replace with actual API call
    {
      id: '1',
      date: '2024-03-15',
      restaurant: 'Pizza Palace',
      total: 850,
      status: 'Delivered',
      items: ['Margherita Pizza', 'Garlic Bread']
    },
    {
      id: '2',
      date: '2024-03-14',
      restaurant: 'Burger King',
      total: 450,
      status: 'Delivered',
      items: ['Whopper', 'French Fries']
    }
  ]);

  const [addresses] = useState([
    // Temporary mock data - replace with actual API call
    {
      id: 1,
      type: 'Home',
      address: '123 Main St, Apartment 4B',
      city: 'Mumbai',
      isDefault: true
    },
    {
      id: 2,
      type: 'Work',
      address: '456 Business Ave',
      city: 'Mumbai',
      isDefault: false
    }
  ]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleViewOrder = (orderId) => {
    navigate(`/orders/${orderId}`);
  };

  // Profile Tab Content
  const renderProfile = () => (
    <Grid container spacing={4}>
      <Grid item xs={12} md={6}>
        <Typography variant="h6" gutterBottom>
          Profile Information
        </Typography>
        <List>
          <ListItem>
            <ListItemIcon>
              <PersonIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Full Name"
              secondary={user?.full_name || user?.username || 'Not provided'}
            />
            <IconButton size="small">
              <EditIcon fontSize="small" />
            </IconButton>
          </ListItem>
          <ListItem>
            <ListItemIcon>
              <EmailIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Email"
              secondary={user?.email || 'Not provided'}
            />
            <IconButton size="small">
              <EditIcon fontSize="small" />
            </IconButton>
          </ListItem>
          <ListItem>
            <ListItemIcon>
              <PhoneIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Phone"
              secondary={user?.phone || 'Not provided'}
            />
            <IconButton size="small">
              <EditIcon fontSize="small" />
            </IconButton>
          </ListItem>
        </List>
      </Grid>
    </Grid>
  );

  // Orders Tab Content
  const renderOrders = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Order History
      </Typography>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Restaurant</TableCell>
              <TableCell>Items</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>#{order.id}</TableCell>
                <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                <TableCell>{order.restaurant}</TableCell>
                <TableCell>{order.items.join(', ')}</TableCell>
                <TableCell>₹{order.total}</TableCell>
                <TableCell>
                  <Chip
                    label={order.status}
                    color={order.status === 'Delivered' ? 'success' : 'primary'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Button
                    size="small"
                    onClick={() => handleViewOrder(order.id)}
                  >
                    View Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  // Addresses Tab Content
  const renderAddresses = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6">
          Saved Addresses
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ borderRadius: 2 }}
        >
          Add New Address
        </Button>
      </Box>
      <Grid container spacing={3}>
        {addresses.map((address) => (
          <Grid item xs={12} md={6} key={address.id}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>
                    {address.type}
                  </Typography>
                  {address.isDefault && (
                    <Chip label="Default" size="small" color="primary" />
                  )}
                </Box>
                <Typography variant="body1" paragraph>
                  {address.address}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {address.city}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    variant="outlined"
                  >
                    Edit
                  </Button>
                  {!address.isDefault && (
                    <Button
                      size="small"
                      startIcon={<DeleteIcon />}
                      color="error"
                      variant="outlined"
                    >
                      Delete
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Profile Header */}
      <Paper elevation={0} sx={{ p: 4, borderRadius: 2, border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: 'primary.main',
              fontSize: '2rem',
              mr: 2,
            }}
          >
            {user?.username?.[0]?.toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h4" gutterBottom>
              {user?.username}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Member since {user?.date_joined ? new Date(user?.date_joined).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }) : 'N/A'}
            </Typography>
          </Box>
        </Box>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab icon={<PersonIcon />} label="Profile" />
          <Tab icon={<ReceiptIcon />} label="Orders" />
          <Tab icon={<LocationIcon />} label="Addresses" />
          <Tab icon={<SettingsIcon />} label="Settings" />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      <Paper elevation={0} sx={{ p: 4, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <TabPanel value={activeTab} index={0}>
          {renderProfile()}
        </TabPanel>
        <TabPanel value={activeTab} index={1}>
          {renderOrders()}
        </TabPanel>
        <TabPanel value={activeTab} index={2}>
          {renderAddresses()}
        </TabPanel>
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6">Account Settings</Typography>
          {/* Add settings content here */}
        </TabPanel>
      </Paper>
    </Container>
  );
};

export default Account; 