import React from 'react';
import { Container, Typography, Box, CssBaseline, Button } from '@mui/material';
import LoginForm from '../components/LoginForm.js';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../useAuthContext.js';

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
  maxWidth: '450px', 
  width: '100%',
  mx: 'auto', 
};

export default function AuthPage() {
  const navigate = useNavigate();
  const { handleLogin } = useAuthContext();

  const handleLoginSuccess = (token) => {
    handleLogin(token); 
    navigate('/dashboard'); 
  };

  return (
    <>
      <CssBaseline />
      <Box sx={AuthContainer}>
        <Container maxWidth="lg">
          <Box mb={4} textAlign="center">
            <Typography variant="h3" sx={{ fontWeight: '900', color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
              Voltelligence {/* NAME CHANGE HERE */}
            </Typography>
          </Box>
          
          <Box sx={FormPaper}>
            <Box textAlign="center" mb={3}>
                <Typography variant="h5" gutterBottom>
                    WELCOME BACK
                </Typography>
            </Box>

            <LoginForm onLoginSuccess={handleLoginSuccess} />
            
            <Button 
                fullWidth 
                onClick={() => navigate('/register')}
                sx={{ mt: 2 }}
            >
                Need to register? Sign Up
            </Button>
          </Box>
        </Container>
      </Box>
    </>
  );
}