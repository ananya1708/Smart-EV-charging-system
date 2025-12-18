const express = require('express');
const router = express.Router();
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// ✅ Use environment variable for JWT secret
const JWT_SECRET = process.env.JWT_SECRET || "default_secret_key";

// =====================
// Registration Route
// =====================
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, vehicle } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already registered." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      vehicle
    });

    await newUser.save();
    res.status(201).json({ message: "User registered successfully ✅" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================
// Login Route with JWT (updated to include email)
// =====================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found ❌" });

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials ❌" });

    // Include both id and email in JWT payload for email sending
    const payload = { id: user.id, email: user.email };

    // Create JWT token
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

    // Send user data + token
    res.json({
      message: "Login successful ✅",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        vehicle: user.vehicle
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================
// JWT Authentication Middleware (used internally for profile)
// =====================
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "No token provided ❌" });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET); 
    req.userId = decoded.id; // for profile routes
    req.userEmail = decoded.email; // email available internally if needed
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token ❌" });
  }
};

// =====================
// Protected Profile Route (GET)
// =====================
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found ❌" });

    res.json({
      message: "Profile fetched successfully ✅",
      user: {
        ...user._doc,
        id: user.id
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================
// Update Profile Route (PUT)
// =====================
router.put('/update/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    const updatedData = req.body;

    // Hash password if provided
    if (updatedData.password) {
      const salt = await bcrypt.genSalt(10);
      updatedData.password = await bcrypt.hash(updatedData.password, salt);
    }

    const user = await User.findByIdAndUpdate(userId, updatedData, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
