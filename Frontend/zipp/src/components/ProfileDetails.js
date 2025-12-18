import React, { useState } from 'react';
import { Box, Typography, Grid, Paper, Divider, Button } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { useAuthContext } from '../useAuthContext.js';
import EditProfileForm from './EditProfileForm.js';

const primaryLightBlue = '#4a90e2';
const textColor = '#333';
const borderColor = '#e0e0e0';

export default function ProfileDetails() {
  const { user, loading } = useAuthContext();
  const [isEditing, setIsEditing] = useState(false);

  if (loading) {
    return <Typography color={textColor}>Loading profile details...</Typography>;
  }

  if (!user) {
    return (
      <Paper elevation={4} sx={{ padding: 3, borderRadius: '8px', backgroundColor: 'white', color: textColor }}>
        <Typography variant="h6" color="error">Could not load profile.</Typography>
        <Typography variant="body2" sx={{ color: '#666', mt: 1 }}>
          Please ensure backend is running or mock data is configured.
        </Typography>
      </Paper>
    );
  }

  const vehicle = user.vehicle || {}; 

  if (isEditing) {
    return (
      <Paper elevation={4} sx={{ padding: 3, borderRadius: '8px', backgroundColor: 'white', color: textColor }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: primaryLightBlue }}>
          EDIT PROFILE
        </Typography>
        <Divider sx={{ mb: 3, borderColor: borderColor }} />
        <EditProfileForm onClose={() => setIsEditing(false)} />
      </Paper>
    );
  }

  return (
    <Paper elevation={4} sx={{ padding: 3, borderRadius: '8px', backgroundColor: 'white', color: textColor }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: textColor }}>
          PROFILE INFORMATION
        </Typography>
        <Button 
          size="small" 
          variant="contained" 
          startIcon={<EditIcon />}
          onClick={() => setIsEditing(true)}
          sx={{ backgroundColor: primaryLightBlue, '&:hover': { backgroundColor: '#6aa8ee' }, color: 'white' }}
        >
          EDIT PROFILE
        </Button>
      </Box>
      <Divider sx={{ mb: 3, borderColor: borderColor }} />

      <Grid container spacing={4}>
        {/* === Personal Details === */}
        <Grid item xs={12} sm={6}>
          <Box sx={{ p: 2, border: `1px solid ${borderColor}`, borderRadius: '4px', minHeight: 180, backgroundColor: '#f9f9f9' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1, color: textColor }}>
              PERSONAL DETAILS
            </Typography>
            <Typography variant="body2">Name: {user.name}</Typography>
            <Typography variant="body2">Email: {user.email}</Typography>
            <Typography variant="body2">Phone: {user.phone}</Typography>
          </Box>
        </Grid>

        {/* === Vehicle Details === */}
        <Grid item xs={12} sm={6}>
          <Box sx={{ p: 2, border: `1px solid ${borderColor}`, borderRadius: '4px', minHeight: 180, backgroundColor: '#f9f9f9' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1, color: textColor }}>
              VEHICLE DETAILS
            </Typography>
            <Typography variant="body2">Vehicle ID: {vehicle.vehicleId || 'N/A'}</Typography>
            <Typography variant="body2">Charger Type: {vehicle.chargerType || 'N/A'}</Typography>
            <Typography variant="body2">Priority: {user.priority || 'Low'}</Typography>
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ mt: 4, textAlign: 'right' }}>
        <Button 
          variant="contained" 
          sx={{ py: 1, px: 3, backgroundColor: primaryLightBlue, '&:hover': { backgroundColor: '#6aa8ee' }, color: 'white' }}
          disabled
        >
          UPDATE VEHICLE DETAILS
        </Button>
      </Box>
    </Paper>
  );
}
