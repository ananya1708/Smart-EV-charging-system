const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const Station = require("../models/station");
const auth = require("../middleware/auth");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
require("dotenv").config(); // load .env variables

// --- Setup Nodemailer transporter ---
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // must be the 16-character App Password
  },
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) console.error("Transporter config error:", error);
  else console.log("Nodemailer transporter ready ✅");
});

// 📅 POST /api/bookings/book
router.post("/book", auth, async (req, res) => {
  console.log("Booking API called");
  console.log("Request body:", req.body);
  console.log("Auth user:", req.user);

  let session;

  try {
    const { stationId, connectorType, startTime, endTime } = req.body;
    const userId = req.user.id;

    // --- 1️⃣ Basic Validation ---
    if (!stationId || !connectorType || !startTime || !endTime) {
      return res.status(400).json({
        message:
          "Missing required booking fields (stationId, connectorType, startTime, endTime).",
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end)
      return res
        .status(400)
        .json({ message: "Start time must be strictly before end time." });

    if (start < new Date())
      return res
        .status(400)
        .json({ message: "Cannot book a slot in the past." });

    // --- 2️⃣ Start Transaction ---
    session = await mongoose.startSession();
    session.startTransaction();

    const station = await Station.findById(stationId).session(session);
    if (!station) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Station not found." });
    }

    // --- ✅ FIX: Make connector matching case-insensitive & space/parentheses-tolerant ---
    const normalize = (s) =>
      s?.trim().toLowerCase().replace(/\s*\(.*?\)\s*/g, "");

    const totalSlots = station.connectors
      ? station.connectors.filter(
          (c) => normalize(c.type) === normalize(connectorType)
        ).length
      : 0;

    console.log("🔌 Available connectors:", station.connectors.map(c => c.type));
    console.log("🔍 Requested connector:", connectorType);
    console.log("✅ Matching slots found:", totalSlots);

    if (totalSlots === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        message: `Connector type '${connectorType}' is not available at this station.`,
      });
    }

    const currentBookingsCount = await Booking.countDocuments({
      station: stationId,
      connectorType,
      status: "Confirmed",
      startTime: { $lt: end },
      endTime: { $gt: start },
    }).session(session);

    const availableSlots = Math.max(0, totalSlots - currentBookingsCount);

    if (availableSlots <= 0) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(409)
        .json({ message: "All slots are fully booked for this time range." });
    }

    const newBooking = new Booking({
      user: userId,
      station: stationId,
      connectorType,
      startTime: start,
      endTime: end,
      status: "Confirmed",
    });

    await newBooking.save({ session });

    await session.commitTransaction();
    session.endSession();

    console.log("✅ Booking saved:", newBooking);

    // --- 3️⃣ Send Email Confirmation ---
    if (!req.user.email) {
      console.warn("⚠️ User email is missing! Cannot send email.");
    } else {
      console.log("📧 Attempting to send email to:", req.user.email);

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: req.user.email,
        subject: "EV Charging Slot Booking Confirmation",
        text: `Hello ${req.user.name || "User"},

Your booking at station "${station.name}" is confirmed. ⚡
Connector Type: ${connectorType}
Date: ${start.toDateString()}
Time: ${start.toLocaleTimeString()} - ${end.toLocaleTimeString()}

Thank you for using our service! 🚗🔋`,
      };

      try {
        const info = await transporter.sendMail(mailOptions);
        console.log("✅ Email sent successfully:", info.response);
      } catch (err) {
        console.error("❌ Email sending error:", err);
      }
    }

    // --- 4️⃣ Respond to frontend ---
    res.status(201).json({
      message: "Booking successful!",
      booking: newBooking,
      availableSlots: availableSlots - 1,
    });
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    console.error("❌ Booking Error:", error);
    res.status(500).json({ message: "Server error during booking." });
  }
});

module.exports = router;
