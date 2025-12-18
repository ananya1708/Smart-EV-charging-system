import React, { useState } from 'react';
import { TextField, Button, Grid, Typography, Box, Alert } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // ✅ For redirection

const REGISTER_URL = 'http://localhost:5000/api/auth/register'; // ✅ Updated backend port

export default function RegistrationForm() {
  const navigate = useNavigate(); // ✅ Navigation hook

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    vehicleId: '',
    chargerType: '',
    priority: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // ✅ Data structure exactly as backend expects
    const apiData = {
      name: formData.fullName,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      vehicle: {
        vehicleId: formData.vehicleId,
        chargerType: formData.chargerType,
      },
      priority: formData.priority,
    };

    // 🧩 Debug log to check what’s being sent
    console.log("📤 Sending registration data to backend:", apiData);

    // Validate password
    if (!formData.password) {
      setError('Password field is required.');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(REGISTER_URL, apiData);
      console.log("✅ Registration success response:", response.data);

      navigate('/'); // ✅ Redirect to login after success
    } catch (err) {
      console.error("❌ Registration error:", err.response?.data || err.message);
      setError(err.response?.data?.message || 'Registration failed. Check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* PERSONAL INFORMATION */}
      <Box mb={3} sx={{
        border: '1px solid #ccc',
        borderRadius: '8px',
        padding: '20px',
        backgroundColor: '#f9f9f9',
      }}>
        <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>
          PERSONAL INFORMATION
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} required disabled={loading} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required disabled={loading} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField 
              fullWidth 
              label="Password" 
              name="password" 
              type="password" 
              value={formData.password} 
              onChange={handleChange} 
              required 
              disabled={loading} 
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} required disabled={loading} />
          </Grid>
        </Grid>
      </Box>

      {/* VEHICLE INFORMATION */}
      <Box mb={3} sx={{
        border: '1px solid #ccc',
        borderRadius: '8px',
        padding: '20px',
        backgroundColor: '#f9f9f9',
      }}>
        <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 'bold' }}>
          VEHICLE INFORMATION
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Vehicle ID" name="vehicleId" value={formData.vehicleId} onChange={handleChange} required disabled={loading} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField 
              fullWidth 
              label="Charger Type" 
              name="chargerType" 
              value={formData.chargerType} 
              onChange={handleChange} 
              required 
              disabled={loading} 
            />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Priority" name="priority" value={formData.priority} onChange={handleChange} required disabled={loading} />
          </Grid>
        </Grid>
      </Box>

      <Button
        type="submit"
        fullWidth
        variant="contained"
        color="primary"
        sx={{ mt: 4, py: 1.5 }}
        disabled={loading}
      >
        {loading ? 'REGISTERING...' : 'REGISTER'}
      </Button>
    </Box>
  );
}
