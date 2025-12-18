import React from 'react';
import { Box, Typography, Grid, Paper, Divider, Switch, FormControlLabel, Button, TextField } from '@mui/material';

const primaryLightBlue = '#4a90e2';
const textColor = '#333';
const borderColor = '#e0e0e0';

// Component for a clean settings panel card
const SettingsPanel = ({ title, children }) => (
    <Paper 
        elevation={4} 
        sx={{ 
            p: 3, 
            borderRadius: '8px', 
            backgroundColor: 'white', 
            color: textColor, 
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            mb: 4 // Margin bottom for separation
        }}
    >
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: primaryLightBlue }}>
            {title}
        </Typography>
        <Divider sx={{ my: 2, borderColor: borderColor }} />
        <Box sx={{ p: 1 }}>
            {children}
        </Box>
    </Paper>
);


export default function SettingsPage() {
    // --- Frontend State Placeholders ---
    const [alerts, setAlerts] = React.useState({ email: true, sms: false });
    
    return (
        <Box sx={{ p: 4, pt: 2 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 4, color: 'white' }}>
                APPLICATION SETTINGS
            </Typography>

            <Grid container spacing={4}>
                {/* 1. Account Management (Takes 1/3 width) */}
                <Grid item xs={12} md={4}>
                    <SettingsPanel title="ACCOUNT MANAGEMENT">
                        <Typography variant="body2" sx={{ mb: 2, color: '#666' }}>
                            Update your login credentials and personal information.
                        </Typography>
                        
                        <Button 
                            fullWidth 
                            variant="contained" 
                            sx={{ mb: 1, backgroundColor: primaryLightBlue, '&:hover': { backgroundColor: '#6aa8ee' } }}
                            // In a real app, this would open a modal
                        >
                            Change Password
                        </Button>
                        
                        <Button 
                            fullWidth 
                            variant="outlined" 
                            color="error"
                        >
                            Delete Account (Danger Zone)
                        </Button>
                    </SettingsPanel>
                </Grid>

                {/* 2. Notification Preferences & Display (Takes 2/3 width) */}
                <Grid item xs={12} md={8}>
                    
                    {/* Notification Panel */}
                    <SettingsPanel title="NOTIFICATION PREFERENCES">
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <FormControlLabel
                                    control={
                                        <Switch 
                                            checked={alerts.email} 
                                            onChange={(e) => setAlerts({...alerts, email: e.target.checked})} 
                                            sx={{ '& .MuiSwitch-thumb': { backgroundColor: alerts.email ? primaryLightBlue : '#ccc' } }}
                                        />
                                    }
                                    label="Enable Email Alerts"
                                />
                                <Typography variant="caption" display="block" color="#999">
                                    Receive alerts for maintenance, charging status, and safety issues.
                                </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControlLabel
                                    control={
                                        <Switch 
                                            checked={alerts.sms} 
                                            onChange={(e) => setAlerts({...alerts, sms: e.target.checked})} 
                                            sx={{ '& .MuiSwitch-thumb': { backgroundColor: alerts.sms ? primaryLightBlue : '#ccc' } }}
                                        />
                                    }
                                    label="Enable SMS Alerts"
                                />
                                <Typography variant="caption" display="block" color="#999">
                                    High-priority alerts sent directly to your phone.
                                </Typography>
                            </Grid>
                        </Grid>
                    </SettingsPanel>

                    {/* Display & Map Settings Panel */}
                    <SettingsPanel title="DISPLAY & MAP SETTINGS">
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <TextField 
                                    select 
                                    fullWidth 
                                    label="Default Measurement Unit" 
                                    defaultValue="metric"
                                    SelectProps={{ native: true }}
                                    // Styled for white card
                                    InputLabelProps={{ style: { color: '#666' } }}
                                    InputProps={{ style: { color: textColor } }}
                                >
                                    <option value="metric">Metric (km/h, °C)</option>
                                    <option value="imperial">Imperial (mph, °F)</option>
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField 
                                    select 
                                    fullWidth 
                                    label="Default Map Style" 
                                    defaultValue="street"
                                    SelectProps={{ native: true }}
                                    // Styled for white card
                                    InputLabelProps={{ style: { color: '#666' } }}
                                    InputProps={{ style: { color: textColor } }}
                                >
                                    <option value="street">Street View</option>
                                    <option value="satellite">Satellite Imagery</option>
                                    <option value="dark">Dark Mode Map</option>
                                </TextField>
                            </Grid>
                        </Grid>
                    </SettingsPanel>
                </Grid>
            </Grid>
        </Box>
    );
}