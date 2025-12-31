const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');

// GET request to fetch all movies
router.get('/', async (req, res) => {
    try {
        const movies = await Movie.find();
        res.json(movies);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST request to create a new movie (Admin)
router.post('/', async (req, res) => {
    const { title, description, poster, showtimes } = req.body;
    try {
        const newMovie = new Movie({ title, description, poster, showtimes });
        await newMovie.save();
        res.status(201).json(newMovie);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE request to delete a movie (Admin)
router.delete('/:id', async (req, res) => {
    try {
        await Movie.findByIdAndDelete(req.params.id);
        res.json({ message: 'Movie deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
