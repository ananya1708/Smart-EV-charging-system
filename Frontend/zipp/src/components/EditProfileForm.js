import React, { useState } from 'react';
import { TextField, Button, Grid, Box, Alert } from '@mui/material';
import axios from 'axios';
import { useAuthContext } from '../useAuthContext.js';

// ✅ Correct backend endpoint
const UPDATE_URL = 'http://localhost:5000/api/auth/update'; 

const primaryLightBlue = '#4a90e2';
const textColor = '#333';
const borderColor = '#e0e0e0';

export default function EditProfileForm({ onClose }) {
  const { user, fetchUserProfile } = useAuthContext();

  const [formData, setFormData] = useState({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    address: user.address || '',
    vehicleId: user.vehicle?.vehicleId || '',
    chargerType: user.vehicle?.chargerType || '',
    priority: user.priority || '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const apiData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      vehicle: {
        vehicleId: formData.vehicleId,
        chargerType: formData.chargerType, // ✅ Matches backend schema
      },
      priority: formData.priority,
    };

    try {
      const token = localStorage.getItem('authToken');
      const response = await axios.put(
        `${UPDATE_URL}/${user._id}`, // ✅ Pass user ID dynamically
        apiData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log('✅ Profile updated:', response.data);
      setSuccess(true);

      // Refresh the profile data from backend
      await fetchUserProfile();

      // Auto-close edit form
      setTimeout(onClose, 1500);
    } catch (err) {
      console.error('❌ Update error:', err);
      setError(err.response?.data?.message || 'Profile update failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>Profile updated successfully!</Alert>}

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Full Name" name="name" value={formData.name} onChange={handleChange} required disabled={loading} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required disabled={loading} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} required disabled={loading} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Address" name="address" value={formData.address} onChange={handleChange} disabled={loading} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Vehicle ID" name="vehicleId" value={formData.vehicleId} onChange={handleChange} required disabled={loading} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Charger Type" name="chargerType" value={formData.chargerType} onChange={handleChange} required disabled={loading} />
        </Grid>
        <Grid item xs={12}>
          <TextField fullWidth label="Priority" name="priority" value={formData.priority} onChange={handleChange} required disabled={loading} />
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
        <Button
          variant="outlined"
          onClick={onClose}
          disabled={loading}
          sx={{ color: primaryLightBlue, borderColor: primaryLightBlue }}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={loading}
          sx={{ backgroundColor: primaryLightBlue, color: 'white' }}
        >
          {loading ? 'SAVING...' : 'SAVE CHANGES'}
        </Button>
      </Box>
    </Box>
  );
}
