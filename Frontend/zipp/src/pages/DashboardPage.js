import React, { useEffect, useState } from 'react';
import { Box, Toolbar, Typography, Grid, Paper } from '@mui/material';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../components/Navbar.js';
import ProfileDetails from '../components/ProfileDetails.js'; 
import LiveMap from '../components/LiveMap.js'; 
import LocationPicker from '../components/LocationPicker.js';
import SettingsPage from './SettingsPage.js'; 
import { useAuthContext } from '../useAuthContext.js';

// ⭐ ADD THIS IMPORT
import FaultMonitor from "../components/FaultMonitor.js";

const primaryDarkBackground = '#1a1a2e';

const DashboardHome = () => {
  const { user } = useAuthContext();
  const userName = user?.name ? user.name.split(' ')[0].toUpperCase() : 'USER';
  
  const [showProfile, setShowProfile] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowProfile(false), 5000);
    return () => clearTimeout(timer);
  }, []);
  
  return (
    <Box sx={{ p: 4, pt: 2 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 4, color: 'white' }}>
        WELCOME HOME, {userName}!
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <LocationPicker /> 
        </Grid>

        {showProfile && (
          <Grid item xs={12} md={8}>
            <ProfileDetails />
          </Grid>
        )}
      </Grid>
      
     
    </Box>
  );
};

const LiveMapPage = () => (
  <Box sx={{ p: 4, pt: 2 }}>
    <Paper elevation={3} sx={{ p: 3, backgroundColor: 'white', color: '#333', borderRadius: '8px', minHeight: 'calc(100vh - 180px)' }}>
      <LiveMap />
    </Paper>
  </Box>
);

export default function DashboardPage() {

  // ⭐ ADD THIS — we need the user email
  const { user } = useAuthContext();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: primaryDarkBackground }}>
      <Navbar />

      {/* ⭐ Fault Detection Component */}
      <FaultMonitor userEmail={user?.email} />

      <Box
        component="main"
        sx={{ 
          flexGrow: 1, 
          width: '100%',
          backgroundColor: primaryDarkBackground,
          minHeight: '100vh',
        }}
      >
        <Toolbar sx={{ minHeight: '80px' }} /> 
        
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="profile" element={<ProfileDetails />} /> 
          <Route path="location" element={<LiveMapPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Routes>
      </Box>
    </Box>
  );
}
