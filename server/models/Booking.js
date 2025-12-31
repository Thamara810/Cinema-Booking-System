const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seatIds: [{ type: String, required: true }],
    movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    showtime: { type: String, required: true }, // e.g., "10:00 AM"
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', BookingSchema);
