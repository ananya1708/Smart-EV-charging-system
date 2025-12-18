import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Avatar } from '@mui/material';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuthContext } from '../useAuthContext.js';

const primaryDarkBlue = '#1a1a2e'; 
const primaryLightBlue = '#4a90e2';
const hoverColor = '#6aa8ee'; // Slightly brighter blue for hover

const navItems = [
    { text: 'DASHBOARD', path: '/dashboard' },
    { text: 'PROFILE', path: '/dashboard/profile' },
    { text: 'LIVE LOCATION', path: '/dashboard/location' },
    { text: 'SETTINGS', path: '/dashboard/settings' },
];

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const context = useAuthContext();
    const user = context ? context.user : null;
    const handleLogout = context ? context.handleLogout : () => {};
    
    const handleSignOut = () => {
        handleLogout();
        navigate('/');
    };
    
    const userName = user?.name || 'User'; 
    const firstName = userName.split(' ')[0];
    const initial = userName.charAt(0).toUpperCase();

    return (
        <AppBar 
            position="fixed" 
            sx={{ 
                zIndex: (theme) => theme.zIndex.drawer + 1,
                backgroundColor: primaryDarkBlue,
                color: 'white',
                boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
                borderBottom: `2px solid ${primaryLightBlue}`
            }}
        >
            <Toolbar sx={{ justifyContent: 'space-between' }}>
                {/* 1. Logo/App Title */}
                <Typography 
                    variant="h6" 
                    component={Link} 
                    to="/dashboard"
                    sx={{ 
                        textDecoration: 'none', 
                        color: 'white', 
                        fontWeight: 'bold',
                        mr: 4
                    }}
                >
                    Voltelligence
                </Typography>

                {/* 2. Primary Navigation Links */}
                <Box sx={{ flexGrow: 1, display: 'flex' }}>
                    {navItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <Button
                                key={item.text}
                                component={Link}
                                to={item.path}
                                sx={{
                                    color: isActive ? primaryLightBlue : 'white',
                                    fontWeight: isActive ? 'bold' : 'normal',
                                    borderBottom: isActive ? `3px solid ${primaryLightBlue}` : '3px solid transparent',
                                    borderRadius: 0,
                                    py: 3, // Increase vertical padding for a taller look
                                    '&:hover': {
                                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                        borderBottom: `3px solid ${hoverColor}`,
                                    }
                                }}
                            >
                                {item.text}
                            </Button>
                        );
                    })}
                </Box>
                
                {/* 3. User & Sign Out */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography 
                        variant="body1" 
                        sx={{ mr: 1, color: primaryLightBlue, fontWeight: 'bold' }}
                    >
                        {firstName}
                    </Typography>
                    
                    <Avatar sx={{ width: 32, height: 32, bgcolor: primaryLightBlue }}>{initial}</Avatar>
                    
                    <Button 
                        color="inherit" 
                        onClick={handleSignOut}
                        sx={{ 
                            color: 'white', 
                            ml: 2, 
                            border: '1px solid white', 
                            '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' } 
                        }}
                    >
                        SIGN OUT
                    </Button>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;