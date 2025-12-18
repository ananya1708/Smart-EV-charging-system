const mongoose = require('mongoose');

const ConnectorSchema = new mongoose.Schema({
    // Foreign Key: Link to the parent Station document (MongoDB's _id)
    stationId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Station', 
        required: true 
    },
    // Unique ID for THIS specific plug from OCM (used for upsert/lookup)
    ocmConnectorId: { 
        type: Number, 
        required: true, 
        unique: true, 
        index: true 
    }, 
    type: { // e.g., 'CCS Type 2', 'CHAdeMO'
        type: String, 
        required: true 
    }, 
    powerKW: { 
        type: Number, 
        default: 0 
    }, 
    // Real-time status from OCM (e.g., 'Available', 'In Use', 'Faulted')
    status: { 
        type: String, 
        required: true 
    }, 
    isAvailable: { // True if status === 'Available'
        type: Boolean, 
        default: false 
    },
    
    // -------- CRITICAL FOR BOOKING IMPLEMENTATION --------
    isReserved: { 
        type: Boolean, 
        default: false 
    },
    reservedUntil: { 
        type: Date, 
        default: null 
    },
    reservedByUserId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        default: null 
    },
    // Store the raw OCM connection type ID for advanced filtering if needed
    ocmConnectionTypeID: {
        type: Number,
        default: null
    }
});

module.exports = mongoose.model('Connector', ConnectorSchema);