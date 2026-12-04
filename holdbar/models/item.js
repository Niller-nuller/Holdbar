const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    amount: {type: String, required: true, trim: true},
    category: {
        type: String,
        required: true,
        trim: true,
        default: 'Andet',
        enum: ['Mejeri', 'Frugt & grønt', 'Kød & fisk', 'Brød & bagværk', 'Drikkevarer', 'Frost', 'Kolonial', 'Andet'],
    },
    expirationDate: { type: Date, required: true, trim: true },
    expiryNotifiedAt: { type: Date, default: null },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);