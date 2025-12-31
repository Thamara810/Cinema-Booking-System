const mongoose = require('mongoose');

const MovieSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    poster: { type: String }, // URL to image
    showtimes: [{ type: String }] // Array of time strings e.g., ["10:00 AM", "6:00 PM"]
}, { timestamps: true });

module.exports = mongoose.model('Movie', MovieSchema);
