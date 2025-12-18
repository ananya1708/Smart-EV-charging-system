// backend/models/booking.js

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    // User who made the booking
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', // Reference to your existing User model
        required: true 
    },
    // The station being booked
    station: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Station', // Reference to your existing Station model
        required: true 
    },
    // The specific connector type (e.g., 'Type 2', 'CCS', 'CHAdeMO')
    connectorType: { 
        type: String, 
        required: true 
    },
    // Start time of the charging session
    startTime: { 
        type: Date, 
        required: true 
    },
    // End time of the charging session
    endTime: { 
        type: Date, 
        required: true 
    },
    // Status of the booking
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
        default: 'Confirmed' 
    }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);