// This code is already in your project and includes the Profile link
import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Typography, Box } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonIcon from '@mui/icons-material/Person';
import { Link, useLocation } from 'react-router-dom';

const drawerWidth = 240;
const primaryDarkBlue = '#1a1a2e';
const primaryLightBlue = '#4a90e2';

const Sidebar = () => {
    const location = useLocation();

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
        // CONFIRMED: Profile link is here
        { text: 'Profile', icon: <PersonIcon />, path: '/dashboard/profile' },
        // CONFIRMED: Live Location link is here
        { text: 'Live Location', icon: <LocationOnIcon />, path: '/dashboard/location' },
        { text: 'Settings', icon: <SettingsIcon />, path: '/dashboard/settings' },
    ];
    // ... rest of the component (already styled and correct)
    return ( /* ... Drawer rendering ... */
        <Drawer
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    backgroundColor: primaryDarkBlue, 
                    color: 'white',
                    borderRight: `1px solid ${primaryLightBlue}`,
                },
            }}
            variant="permanent"
            anchor="left"
        >
            <Box sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    Voltelligence
                </Typography>
            </Box>
            <List>
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path || (location.pathname === '/dashboard' && item.path === '/dashboard');
                    
                    return (
                        <ListItem 
                            button 
                            key={item.text} 
                            component={Link} 
                            to={item.path} 
                            sx={{ 
                                backgroundColor: isActive ? 'rgba(74, 144, 226, 0.2)' : 'transparent',
                                borderLeft: isActive ? `5px solid ${primaryLightBlue}` : 'none',
                                pl: isActive ? 1.5 : 2,
                                '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' } 
                            }}
                        >
                            <ListItemIcon>
                                {React.cloneElement(item.icon, { 
                                    sx: { 
                                        color: isActive ? primaryLightBlue : 'white'
                                    } 
                                })}
                            </ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItem>
                    );
                })}
            </List>
        </Drawer>
    );
};

export default Sidebar;