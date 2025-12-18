// LocationPicker.js
import React, { useState } from "react";
import {
    Box,
    Button,
    Typography,
    Paper,
    Grid,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Switch,
    FormControlLabel,
} from "@mui/material";
import RoomIcon from "@mui/icons-material/Room";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import axios from "axios";
import BookingModal from "./BookingModal.js";
import { useAuthContext } from "../useAuthContext.js";

const CONNECTION_TYPE_MAP = {
    1: "Unknown",
    2: "Type 1 (J1772)",
    3: "Type 3 (Scame)",
    25: "AVCON",
    29: "CHAdeMO",
    30: "Type 1 (J1772)",
    31: "Type 2 (Mennekes)",
    32: "Type 3 (Scame)",
    33: "CCS Type 1 (Combo)",
    34: "CCS Type 2 (Combo)",
    43: "Tesla (Proprietary)",
    50: "Type 3 (Scame)",
    52: "GB/T AC",
    53: "GB/T DC",
    default: "Unknown/Proprietary",
};

export default function LocationPicker() {
    const { user } = useAuthContext();

    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [address, setAddress] = useState("No location selected");
    const [stations, setStations] = useState([]);
    const [selectedConnector, setSelectedConnector] = useState("");
    const [showAvailableOnly, setShowAvailableOnly] = useState(false);
    const [loading, setLoading] = useState(false);

    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [selectedStation, setSelectedStation] = useState(null);

    // track bookings per station (keeps record)
    const [bookedSlots, setBookedSlots] = useState({});

    const fetchStations = async (lat, lon) => {
        if (!lat || !lon) return;
        try {
            setLoading(true);
            const stationsRes = await axios.get(
                `http://localhost:5000/api/geo/nearby-chargers?lat=${lat}&lon=${lon}`
            );
            setStations(stationsRes.data || []);
        } catch (err) {
            console.error("Error fetching nearby stations:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchLocationData = async (lat, lon) => {
        setLatitude(lat);
        setLongitude(lon);
        try {
            setLoading(true);
            const addressRes = await axios.get(
                `http://localhost:5000/api/geo/reverse?lat=${lat}&lon=${lon}`
            );
            setAddress(addressRes.data.address || "Unknown location");
            await fetchStations(lat, lon);
        } catch (err) {
            console.error("Error fetching location data:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSetLocation = () => {
        if (!navigator.geolocation) {
            console.error("Geolocation is not supported by your browser.");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude.toFixed(6);
                const lon = position.coords.longitude.toFixed(6);
                fetchLocationData(lat, lon);
            },
            (error) => {
                console.error("Geolocation error:", error);
            }
        );
    };

    const handleBookNowClick = (station) => {
        if (!user) {
            alert("Please log in to book a charging slot.");
            return;
        }
        setSelectedStation(station);
        setIsBookingModalOpen(true);
    };

    const handleBookingSuccess = (bookingDetails) => {
        const { stationId, date, startTime, endTime } = bookingDetails;
        setBookedSlots((prev) => {
            const existing = prev[stationId] || [];
            return {
                ...prev,
                [stationId]: [...existing, { date, startTime, endTime }],
            };
        });

        alert(`✅ Slot booked successfully for ${date} from ${startTime} to ${endTime}.`);
    };

    const handleBookingModalClose = () => {
        setIsBookingModalOpen(false);
        setTimeout(() => setSelectedStation(null), 300);
    };

    const filteredStations = stations.filter((station) => {
        const matchesConnector = selectedConnector
            ? station.connectors.some((c) => c.type === selectedConnector)
            : true;

        const slots = station.availableSlots ? parseInt(station.availableSlots) : 0;
        const matchesAvailability = showAvailableOnly ? slots > 0 : true;

        return matchesConnector && matchesAvailability;
    });

    return (
        <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
                <Paper sx={{ p: 3, borderRadius: "12px", backgroundColor: "#fff" }} elevation={4}>
                    <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
                        CHOOSE YOUR LOCATION
                    </Typography>

                    <Typography variant="body1" sx={{ mb: 2 }}>
                        {address}
                    </Typography>

                    <Button
                        variant="contained"
                        onClick={handleSetLocation}
                        startIcon={<RoomIcon />}
                        fullWidth
                        sx={{
                            backgroundColor: "#1976d2",
                            color: "#fff",
                            fontWeight: "bold",
                            mb: 2,
                        }}
                        disabled={loading}
                    >
                        SET LOCATION
                    </Button>

                    <Paper variant="outlined" sx={{ p: 2, backgroundColor: "#f9f9f9", fontSize: "0.95rem" }}>
                        <Typography><b>Latitude:</b> {latitude || "--"}</Typography>
                        <Typography><b>Longitude:</b> {longitude || "--"}</Typography>
                    </Paper>
                </Paper>
            </Grid>

            <Grid item xs={12} md={8}>
                <Paper sx={{ p: 3, borderRadius: "12px", backgroundColor: "#fff" }} elevation={4}>
                    <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
                        NEARBY CHARGING STATIONS
                    </Typography>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3, flexWrap: "wrap" }}>
                        <FormControl sx={{ minWidth: 200 }}>
                            <InputLabel>Connector Type</InputLabel>
                            <Select
                                value={selectedConnector}
                                onChange={(e) => setSelectedConnector(e.target.value)}
                                label="Connector Type"
                            >
                                <MenuItem value="">All</MenuItem>
                                {Object.values(CONNECTION_TYPE_MAP).map((type, index) => (
                                    <MenuItem key={index} value={type}>{type}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={showAvailableOnly}
                                    onChange={() => setShowAvailableOnly(!showAvailableOnly)}
                                />
                            }
                            label="Show only Available"
                        />
                    </Box>

                    {loading ? (
                        <Typography>Loading stations...</Typography>
                    ) : filteredStations.length === 0 ? (
                        <Typography>No nearby stations found.</Typography>
                    ) : (
                        filteredStations.map((station) => (
                            <Paper
                                key={station.stationId}
                                sx={{
                                    p: 2,
                                    mb: 2,
                                    backgroundColor: "#f4f6f8",
                                    borderRadius: "10px",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                                elevation={2}
                            >
                                <Box>
                                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                                        {station.name}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: "#666" }}>
                                        {station.availableSlots} / {station.totalSlots || "N/A"} SLOTS AVAILABLE
                                    </Typography>
                                    <Box sx={{ display: "flex", gap: 1, mt: 1, flexWrap: "wrap" }}>
                                        {station.connectors.map((c, i) => (
                                            <Box key={i} sx={{
                                                backgroundColor: "#e0f2f1",
                                                px: 1.5,
                                                py: 0.5,
                                                borderRadius: "6px",
                                                fontSize: "0.85rem",
                                            }}>
                                                ⚡ {c.type}
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>

                                <Button
                                    variant="contained"
                                    color="primary"
                                    sx={{ fontWeight: "bold" }}
                                    endIcon={<FlashOnIcon />}
                                    onClick={() => handleBookNowClick(station)}
                                    disabled={!station.availableSlots || station.availableSlots === 0}
                                >
                                    {station.availableSlots > 0 ? "BOOK NOW" : "FULL"}
                                </Button>
                            </Paper>
                        ))
                    )}
                </Paper>
            </Grid>

            {/* always-mounted BookingModal — pass selectedStation (or null) */}
            <BookingModal
                open={isBookingModalOpen}
                onClose={handleBookingModalClose}
                onBookingSuccess={handleBookingSuccess}
                station={
                    selectedStation
                        ? {
                              stationId: selectedStation.stationId,
                              name: selectedStation.name,
                              slot_types: [...new Set(selectedStation.connectors.map((c) => c.type))],
                              availableSlots: selectedStation.availableSlots,
                          }
                        : null
                }
                userEmail={user?.email}
            />
        </Grid>
    );
}
