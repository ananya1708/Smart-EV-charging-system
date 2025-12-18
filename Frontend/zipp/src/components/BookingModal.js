// src/components/BookingModal.js
import React, { useState, useEffect } from "react";
import {
  Modal,
  Box,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import emailjs from "@emailjs/browser";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: 320, sm: 420 },
  bgcolor: "background.paper",
  borderRadius: "12px",
  boxShadow: 24,
  p: 4,
  outline: "none",
};

// Fake backend call for testing
const mockBookingApiCall = async (stationId, slotType, startTime, endTime, date) => {
  return new Promise((resolve) => setTimeout(() => resolve({ success: true }), 1200));
};

// Time slots
const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 6; hour < 22; hour++) {
    const startHour = hour % 12 === 0 ? 12 : hour % 12;
    const endHour = (hour + 1) % 12 === 0 ? 12 : (hour + 1) % 12;
    const startAmPm = hour < 12 ? "AM" : "PM";
    const endAmPm = hour + 1 < 12 ? "AM" : "PM";
    slots.push(`${startHour}:00 ${startAmPm} - ${endHour}:00 ${endAmPm}`);
  }
  return slots;
};

export default function BookingModal({ open, onClose, station, onBookingSuccess, userEmail }) {
  const [selectedSlot, setSelectedSlot] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [bookingStatus, setBookingStatus] = useState(null);
  const [availableSlotsByTime, setAvailableSlotsByTime] = useState({});
  const [displayAvailable, setDisplayAvailable] = useState(0);

  const timeSlots = generateTimeSlots();

  useEffect(() => {
    if (!station) return;
    if (availableSlotsByTime._stationId !== station.stationId) {
      const init = { _stationId: station.stationId };
      timeSlots.forEach((t) => (init[t] = parseInt(station.availableSlots || 0)));
      setAvailableSlotsByTime(init);
    }
  }, [station]);

  useEffect(() => {
    if (open) {
      setSelectedSlot("");
      setSelectedDate("");
      setStartTime("");
      setEndTime("");
      setBookingStatus(null);
      setIsLoading(false);
      setDisplayAvailable(0);
    }
  }, [open]);

  useEffect(() => {
    if (startTime) {
      const [start, end] = startTime.split(" - ");
      setEndTime(end);
      setDisplayAvailable(getAvailableSlots(startTime));
    } else {
      setEndTime("");
      setDisplayAvailable(0);
    }
  }, [startTime, availableSlotsByTime]);

  const getAvailableSlots = (time) => {
    if (!station) return 0;
    if (!time) return parseInt(station.availableSlots || 0);
    return availableSlotsByTime[time] ?? parseInt(station.availableSlots || 0);
  };

  // ✅ Booking logic + EmailJS
  const handleConfirmBooking = async () => {
    if (!selectedSlot || !selectedDate || !startTime) {
      setBookingStatus("error");
      return;
    }

    const available = getAvailableSlots(startTime);
    if (available <= 0) {
      setBookingStatus("full");
      return;
    }

    setIsLoading(true);
    setBookingStatus(null);

    try {
      const res = await mockBookingApiCall(
        station.stationId,
        selectedSlot,
        startTime,
        endTime,
        selectedDate
      );

      if (res.success) {
        setAvailableSlotsByTime((prev) => ({
          ...prev,
          [startTime]: Math.max((prev[startTime] || station.availableSlots) - 1, 0),
        }));
        setDisplayAvailable((prev) => Math.max(prev - 1, 0));
        setBookingStatus("success");

        onBookingSuccess?.({
          stationId: station.stationId,
          date: selectedDate,
          startTime,
          endTime,
        });

        // ✅ Send Email
        if (userEmail) {
          const templateParams = {
            to_email: userEmail,
            station_name: station.name,
            connector_type: selectedSlot,
            booking_date: selectedDate,
            booking_time: startTime,
          };

          await emailjs.send(
            "service_cxav4lq", // ✅ Your EmailJS Service ID
            "template_g873lkc", // ✅ Your Template ID
            templateParams,
            "4jXKoHzBol3z_b-l_" // ✅ Your Public Key
          );

          console.log("📧 Email sent successfully to:", userEmail);
        } else {
          console.warn("⚠ No userEmail provided to send email");
        }

        setTimeout(onClose, 4000);
      } else {
        setBookingStatus("error");
      }
    } catch (err) {
      console.error("❌ Error in booking:", err);
      setBookingStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  if (!station) return null;

  const blurStyle =
    bookingStatus === "success"
      ? { pointerEvents: "none", opacity: 0.3, filter: "blur(2px)" }
      : {};

  return (
    <Modal open={open} onClose={onClose} keepMounted>
      <Box sx={style}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight="bold">
            Book Slot at {station.name}
          </Typography>
          <Button onClick={onClose} sx={{ minWidth: 0, p: 0 }}>
            <CloseIcon />
          </Button>
        </Box>

        {bookingStatus === "success" ? (
          <Alert severity="success">
            ✅ Booking confirmed for {selectedDate}, {startTime} at {station.name}
          </Alert>
        ) : (
          <Box sx={blurStyle}>
            <Typography sx={{ mt: 1, mb: 1 }}>
              Total available slots:{" "}
              <strong>{startTime ? displayAvailable : station.availableSlots}</strong> /{" "}
              {station.availableSlots}
            </Typography>

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel id="slot-type-label">Connector Type</InputLabel>
              <Select
                labelId="slot-type-label"
                value={selectedSlot}
                label="Connector Type"
                onChange={(e) => setSelectedSlot(e.target.value)}
                disabled={isLoading || !station.slot_types?.length}
              >
                {station.slot_types?.length ? (
                  station.slot_types.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem value="">No connectors available</MenuItem>
                )}
              </Select>
            </FormControl>

            <TextField
              type="date"
              fullWidth
              label="Select Date"
              InputLabelProps={{ shrink: true }}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              sx={{ mb: 2 }}
              disabled={isLoading}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel id="start-time-label">Select Time Range</InputLabel>
              <Select
                labelId="start-time-label"
                value={startTime}
                label="Select Time Range"
                onChange={(e) => setStartTime(e.target.value)}
                disabled={isLoading}
              >
                {timeSlots.map((time) => (
                  <MenuItem key={time} value={time}>
                    {time}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="End Time"
              value={endTime || "Select start time first"}
              InputProps={{ readOnly: true }}
              sx={{ mb: 3 }}
            />

            {bookingStatus === "error" && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Please fill all fields correctly.
              </Alert>
            )}
            {bookingStatus === "full" && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                ⚠ This time range is fully booked.
              </Alert>
            )}

            <Button
              variant="contained"
              fullWidth
              onClick={handleConfirmBooking}
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : null}
            >
              {isLoading ? "Processing..." : "Confirm Booking"}
            </Button>
          </Box>
        )}
      </Box>
    </Modal>
  );
}
