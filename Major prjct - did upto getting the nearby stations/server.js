const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors'); 
require('dotenv').config();

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(cors()); 

// Routes Imports
const authRoutes = require('./routes/auth');
const geoRoutes = require('./routes/geo');
const bookingRoutes = require('./routes/booking'); // <-- NEW: Import booking routes

// Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/geo', geoRoutes);
app.use('/api/bookings', bookingRoutes); // <-- NEW: Mount booking routes here

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI) // Mongoose 6+ deprecates options by default
.then(() => console.log('MongoDB connected ✅'))
.catch((err) => console.log('MongoDB connection error ❌', err));

app.get('/', (req, res) => {
    res.send('Server is running ✅');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Server running on port ${PORT}"));