const mongoose = require('mongoose');

const ConfigSchema = new mongoose.Schema({
    rows: { type: Number, default: 5 },
    cols: { type: Number, default: 8 },
    gap: { type: Number, default: 10 } // gap in pixels or standard units
});

// We generally only need one config document.
module.exports = mongoose.model('Config', ConfigSchema);
