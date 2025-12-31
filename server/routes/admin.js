const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

const Config = require('../models/Config');

// Get all bookings
router.get('/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('userId', 'username')
            .populate('movieId', 'title')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// CONFIG ENDPOINTS

// Get Config
router.get('/config', async (req, res) => {
    try {
        let config = await Config.findOne();
        if (!config) {
            config = new Config(); // Defaults
            await config.save();
        }
        res.json(config);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Config
router.post('/config', async (req, res) => {
    const { rows, cols, gap } = req.body;
    try {
        let config = await Config.findOne();
        if (!config) {
            config = new Config({ rows, cols, gap });
        } else {
            config.rows = rows;
            config.cols = cols;
            config.gap = gap;
        }
        await config.save();
        res.json(config);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
