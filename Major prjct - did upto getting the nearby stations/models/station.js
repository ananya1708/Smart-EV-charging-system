const mongoose = require('mongoose');

const ConnectorSchema = new mongoose.Schema({
    // Type of the connector (e.g., 'CCS Type 2 (Combo)', 'Type 1 (J1772)')
    type: {
        type: String,
        required: true,
    },
    // Power output in kilowatts (kW)
    power_kw: {
        type: Number,
        required: true,
    },
    // Optional: Could store the external ID for this specific connector if needed
    ocmConnectorId: {
        type: Number,
    }
}, { _id: false }); // We don't need a separate ID for subdocuments

const StationSchema = new mongoose.Schema({
    // Unique ID from the Open Charge Map data (used for upsert/lookup)
    ocmStationId: { 
        type: Number, 
        required: true, 
        unique: true,
        index: true 
    },
    name: { 
        type: String, 
        required: true 
    },
    // Location data to filter geographically
    lat: { 
        type: Number, 
        required: true 
    },
    lon: { 
        type: Number, 
        required: true 
    },
    // Array defining all individual charging points at this station
    connectors: {
        type: [ConnectorSchema],
        default: [],
    },
    // When was the data last retrieved from the external API?
    lastUpdated: { 
        type: Date, 
        default: Date.now 
    }
});

module.exports = mongoose.model('Station', StationSchema);