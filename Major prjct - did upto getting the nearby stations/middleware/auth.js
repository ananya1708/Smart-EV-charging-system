const jwt = require('jsonwebtoken');
const User = require('../models/user'); // Make sure your User model has an 'email' field
require('dotenv').config();

module.exports = async function(req, res, next) {
    const authHeader = req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ 
            message: 'Access denied. Please ensure you are logged in.' 
        });
    }

    const token = authHeader.replace('Bearer ', '');

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userPayload = decoded.user || decoded;

        if (!userPayload.id && !userPayload._id) { 
            throw new Error('Valid token found, but missing user identifier (id or _id) in payload.');
        }

        // ✅ Fetch the full user from DB to get email
        const user = await User.findById(userPayload.id || userPayload._id);
        if (!user) return res.status(401).json({ message: 'User not found.' });

        // Attach id and email (and name if needed) for booking email
        req.user = {
            id: user._id,
            email: user.email,
            name: user.name // optional
        };

        next();

    } catch (err) {
        console.error("Token Verification Failed:", err.message);
        res.status(401).json({ 
            message: 'Token is invalid or has expired. Please log in again.' 
        });
    }
};
