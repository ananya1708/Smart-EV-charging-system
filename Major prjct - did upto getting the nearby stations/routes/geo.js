const express = require('express');
const axios = require('axios');
const router = express.Router();
const mongoose = require('mongoose');

// -------------------------------------------------------------------
// IMPORT MODELS 
// -------------------------------------------------------------------
const Station = require('../models/station');
const Connector = require('../models/connector');

// -------------------------------------------------------------------
// CONFIGURATION 
// -------------------------------------------------------------------
const LOCATIONIQ_API_KEY = process.env.LOCATIONIQ_API_KEY || 'pk.2c8739baeb8c7a32d80111325195dca6'; 
const LOCATIONIQ_BASE_URL = 'https://us1.locationiq.com/v1';

// EV CHARGING API CONFIGURATION (Open Charge Map)
const OCM_API_KEY = process.env.OCM_API_KEY || 'e00673a9-d6c8-4c79-a24d-0e853924a7f3'; 
const OCM_BASE_URL = 'https://api.openchargemap.io/v3';

// -------------------------------------------------------------------
// CONNECTION TYPE MAP
// -------------------------------------------------------------------
const CONNECTION_TYPE_MAP = {
    1: 'Unknown',
    2: 'Type 1 (J1772)',
    3: 'Type 3 (Scame)',
    25: 'AVCON',
    29: 'CHAdeMO',
    30: 'Type 1 (J1772)',
    31: 'Type 2 (Mennekes)',
    32: 'Type 3 (Scame)',
    33: 'CCS Type 1 (Combo)',
    34: 'CCS Type 2 (Combo)',
    43: 'Tesla (Proprietary)',
    50: 'Type 3 (Scame)',
    52: 'GB/T AC',
    53: 'GB/T DC',
    'default': 'Unknown/Proprietary' 
};

// ----------------------------------------------------------------------
// ENDPOINT 1: REVERSE GEOCODING (/api/geo/reverse)
// ----------------------------------------------------------------------
router.get('/reverse', async (req, res) => {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
        return res.status(400).json({ error: 'Latitude and Longitude are required.' });
    }

    try {
        const response = await axios.get(`${LOCATIONIQ_BASE_URL}/reverse.php`, {
            params: {
                key: LOCATIONIQ_API_KEY,
                lat: lat,
                lon: lon,
                format: 'json'
            }
        });

        const address = response.data.display_name;
        res.json({ address: address });

    } catch (error) {
        console.error("LocationIQ Reverse Geocoding Error:", error.message);
        res.status(500).json({ error: 'Failed to retrieve location details.' });
    }
});


// ----------------------------------------------------------------------
// ENDPOINT 2: NEARBY SEARCH (/api/geo/nearby-chargers)
// ----------------------------------------------------------------------
router.get('/nearby-chargers', async (req, res) => {
    const { lat, lon, distance = 20 } = req.query;

    if (!lat || !lon) {
        return res.status(400).json({ error: 'Latitude and Longitude are required.' });
    }

    const ocmSearchParams = {
        key: OCM_API_KEY,
        latitude: lat,
        longitude: lon,
        distance: distance,
        distanceunit: 'KM',
        maxresults: 50,
        output: 'json',
        compact: false,
        verbose: true,
        camelcase: true
    };

    try {
        const response = await axios.get(`${OCM_BASE_URL}/poi/`, { params: ocmSearchParams });
        const ocmStations = response.data;

        if (!ocmStations || ocmStations.length === 0) {
            return res.status(200).json({ message: 'No EV charging stations found nearby.', stations: [] });
        }

        const finalStationList = [];

        for (const ocmStation of ocmStations) {
            const ocmStationId = ocmStation.id;
            const stationName = ocmStation.addressInfo?.title || 'Charging Station';
            const stationLat = ocmStation.addressInfo?.latitude;
            const stationLon = ocmStation.addressInfo?.longitude;

            if (!stationLat || !stationLon) continue;

            // --- Save/Update Station ---
            const localStation = await Station.findOneAndUpdate(
                { ocmStationId },
                {
                    $set: {
                        name: stationName,
                        lat: stationLat,
                        lon: stationLon,
                        lastUpdated: new Date()
                    }
                },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );

            const stationConnectors = [];
            const connections = ocmStation.connections || [];

            // ✅ Initialize availableSlots same as total connectors count
            let availableSlots = connections.length; // <-- FIXED HERE

            for (const ocmConn of connections) {
                const connectionId = ocmConn.connectionType?.id;
                const connectorType = CONNECTION_TYPE_MAP[connectionId] || CONNECTION_TYPE_MAP['default'];

                const localConnector = await Connector.findOneAndUpdate(
                    { ocmConnectorId: ocmConn.id },
                    {
                        $set: {
                            stationId: localStation._id,
                            type: connectorType,
                            powerKW: ocmConn.powerKW || 0,
                            status: ocmConn.statusType?.title || 'Available',
                            isAvailable: true, // Default to true initially
                            ocmConnectionTypeID: connectionId || null
                        },
                        $setOnInsert: {
                            isReserved: false,
                            reservedByUserId: null,
                            reservedUntil: null
                        }
                    },
                    { upsert: true, new: true, setDefaultsOnInsert: true }
                );

                stationConnectors.push({
                    connectorId: localConnector._id,
                    type: localConnector.type,
                    powerKW: localConnector.powerKW,
                    status: localConnector.status,
                    isAvailable: true,
                    isReserved: localConnector.isReserved
                });
            }

            finalStationList.push({
                stationId: localStation._id,
                name: localStation.name,
                lat: localStation.lat,
                lon: localStation.lon,
                distance: ocmStation.distance,
                availableSlots: availableSlots, // now matches totalSlots
                totalSlots: connections.length,
                connectors: stationConnectors
            });
        }

        res.json(finalStationList);

    } catch (error) {
        const errorMessage = error.response
            ? `OCM API Error: ${error.response.status} - ${error.response.data}`
            : error.message;
        console.error("Open Charge Map Search Error:", errorMessage);
        res.status(500).json({ error: 'Failed to retrieve or process charging station data.' });
    }
});

module.exports = router;
