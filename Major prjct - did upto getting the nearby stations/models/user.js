const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  vehicle: {
    vehicle_id: String,
    vehicle_type: String,
    priority: Number
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
