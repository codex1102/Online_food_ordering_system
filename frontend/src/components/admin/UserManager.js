import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  FormControlLabel,
  Switch,
  Chip,
  Alert,
} from '@mui/material';
import axios from 'axios';
import DataTable from './DataTable';
import { format } from 'date-fns';

const UserManager = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    is_active: true,
    is_staff: false,
    is_superuser: false,
  });

  const columns = [
    { 
      id: 'id', 
      label: 'ID' 
    },
    {
      id: 'username',
      label: 'Username'
    },
    { 
      id: 'email', 
      label: 'Email' 
    },
    {
      id: 'full_name',
      label: 'Full Name',
      format: (_, row) => {
        if (!row) return '-';
        const firstName = row.first_name || '';
        const lastName = row.last_name || '';
        return firstName || lastName ? `${firstName} ${lastName}`.trim() : '-';
      }
    },
    {
      id: 'is_active',
      label: 'Status',
      format: (value) => (
        <Chip 
          label={value ? 'Active' : 'Inactive'} 
          color={value ? 'success' : 'error'}
          size="small"
        />
      )
    },
    {
      id: 'is_staff',
      label: 'Staff',
      format: (value) => value ? 'Yes' : 'No'
    },
    {
      id: 'date_joined',
      label: 'Joined',
      format: (value) => value ? format(new Date(value), 'MMM dd, yyyy') : '-'
    },
  ];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('/api/users/');
      setUsers(response.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError(error.response?.data?.message || 'Failed to fetch users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        is_active: user.is_active,
        is_staff: user.is_staff,
        is_superuser: user.is_superuser,
      });
    } else {
      setEditingUser(null);
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        is_active: true,
        is_staff: false,
        is_superuser: false,
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingUser(null);
  };

  const handleInputChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({
      ...formData,
      [name]: e.target.type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await axios.patch(`/api/users/${editingUser.id}/`, formData);
      } else {
        await axios.post('/api/users/', formData);
      }
      handleClose();
      fetchUsers();
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };

  const handleDelete = async (user) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/users/${user.id}/`);
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        User Management
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <DataTable
        columns={columns}
        data={users}
        onEdit={handleOpen}
        onDelete={handleDelete}
        onAdd={() => handleOpen()}
        loading={loading}
      />

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingUser ? 'Edit User' : 'Add New User'}
        </DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
            <TextField
              fullWidth
              margin="normal"
              label="First Name"
              name="first_name"
              value={formData.first_name}
              onChange={handleInputChange}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Last Name"
              name="last_name"
              value={formData.last_name}
              onChange={handleInputChange}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
            {!editingUser && (
              <TextField
                fullWidth
                margin="normal"
                label="Password"
                name="password"
                type="password"
                onChange={handleInputChange}
                required
              />
            )}
            <Box sx={{ mt: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_active}
                    onChange={handleInputChange}
                    name="is_active"
                  />
                }
                label="Active Account"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_staff}
                    onChange={handleInputChange}
                    name="is_staff"
                  />
                }
                label="Staff Access"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_superuser}
                    onChange={handleInputChange}
                    name="is_superuser"
                  />
                }
                label="Superuser Access"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {editingUser ? 'Save Changes' : 'Add User'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManager; 