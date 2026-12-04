const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mealId: { type: String, required: true },   // the API's id, e.g. "52772"
    name: { type: String, required: true },
    thumbnail: { type: String },
}, { timestamps: true });

favoriteSchema.index({ owner: 1, mealId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);