const express = require('express');
const router = express.Router();
const Seat = require('../models/Seat');
const Booking = require('../models/Booking');

// Get filtered seats (booked ones)
router.get('/', async (req, res) => {
    const { movieId, date, showtime } = req.query;

    if (!movieId || !date || !showtime) {
        return res.status(400).json({ error: "Missing movieId, date, or showtime" });
    }

    try {
        const bookings = await Booking.find({ movieId, date, showtime });
        const bookedSeatIds = bookings.reduce((acc, booking) => [...acc, ...booking.seatIds], []);
        const seats = bookedSeatIds.map(id => ({ id, status: 'booked' }));
        res.json(seats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/book', async (req, res) => {
    const { userId, seatIds, movieId, date, showtime } = req.body;
    try {
        const newBooking = new Booking({
            userId,
            seatIds,
            movieId,
            date,
            showtime
        });
        await newBooking.save();

        const io = req.app.get('io');
        // socket room, e.g. "65e2..._2023-10-27_10:00 AM"
        io.to(`${movieId}_${date}_${showtime}`).emit('seats_booked', seatIds);

        res.status(201).json({ message: 'Booking successful', booking: newBooking });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
