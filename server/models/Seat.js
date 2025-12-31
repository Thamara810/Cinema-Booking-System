const mongoose = require('mongoose');

const SeatSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // e.g. "A1"
    status: { type: String, enum: ['available', 'locked', 'booked'], default: 'available' },
    lockedBy: { type: String, default: null }, // socketId or userId
    lockedAt: { type: Date, default: null } // for expiring locks
});

module.exports = mongoose.model('Seat', SeatSchema);
