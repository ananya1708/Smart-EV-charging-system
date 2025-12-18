import React from 'react';
import { Container, Box, CssBaseline, Typography, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import RegistrationForm from '../components/RegistrationForm.js';

const AuthContainer = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '40px 0', 
  backgroundColor: '#1a1a2e', 
};

const FormPaper = {
  padding: '30px',
  borderRadius: '12px',
  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)',
  maxWidth: '600px', 
  width: '100%',
  mx: 'auto', 
};

export default function RegistrationPage() {
  const navigate = useNavigate();

  const handleRegistrationSuccess = () => {
    alert('Registration Successful! Please log in to continue.');
    navigate('/'); // Redirect to the Login page after successful registration
  };

  return (
    <>
      <CssBaseline />
      <Box sx={AuthContainer}>
        <Container maxWidth="lg">
          <Box mb={4} textAlign="center">
            <Typography variant="h3" sx={{ fontWeight: '900', color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
              IntelliDrive
            </Typography>
          </Box>
          
          <Box sx={FormPaper}>
            <Box textAlign="center" mb={3}>
                <Typography variant="h5" gutterBottom>
                    CREATE YOUR ACCOUNT
                </Typography>
            </Box>
            
            <RegistrationForm onRegistrationSuccess={handleRegistrationSuccess} />
          </Box>
        </Container>
      </Box>
    </>
  );
}