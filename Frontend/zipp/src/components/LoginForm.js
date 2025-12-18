import React, { useState } from 'react';
import { TextField, Button, Box, Link, Alert } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // ✅ Added for redirection

const LOGIN_URL = 'http://localhost:5000/api/auth/login';

export default function LoginForm({ onLoginSuccess }) {
  const [formData, setFormData] = useState({
    emailOrPhone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate(); // ✅ Initialize navigation

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const apiData = {
      email: formData.emailOrPhone, // ✅ backend expects "identifier"
      password: formData.password,
    };

    console.log("🔹 Sending login data:", apiData);

    try {
      const response = await axios.post(LOGIN_URL, apiData);
      console.log("✅ Login success response:", response.data);

      const token = response.data.token;
      if (token) {
        localStorage.setItem('token', token); // ✅ Save token locally
        onLoginSuccess(token); // Notify parent
        navigate('/dashboard'); // ✅ Redirect to dashboard after success
      } else {
        throw new Error("Token not received from server.");
      }
    } catch (err) {
      console.error("❌ Login error:", err.response?.data || err.message);
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box 
      component="form" 
      onSubmit={handleSubmit}
      sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        height: '100%',
        minHeight: '350px' 
      }}
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        fullWidth
        label="Email or Phone Number"
        name="emailOrPhone"
        type="text"
        value={formData.emailOrPhone}
        onChange={handleChange}
        margin="normal"
        required
        disabled={loading}
      />

      <TextField
        fullWidth
        label="Password"
        name="password"
        type="password"
        value={formData.password}
        onChange={handleChange}
        margin="normal"
        required
        disabled={loading}
      />

      <Box display="flex" justifyContent="flex-end" mb={3}>
        <Link href="#" variant="body2" underline="hover">
          Forgot Password?
        </Link>
      </Box>

      <Button
        type="submit"
        fullWidth
        variant="contained"
        color="secondary"
        sx={{ py: 1.5 }}
        disabled={loading}
      >
        {loading ? 'LOGGING IN...' : 'LOGIN'}
      </Button>
    </Box>
  );
}
