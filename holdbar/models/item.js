const mongoose = require('mongoose');

const itemCategories = [
    'Mejeri',
    'Frugt og grønt',
    'Kød og fisk',
    'Brød og bagværk',
    'Kolonial',
    'Frost',
    'Drikkevarer',
    'Andet',
];

function hasPositiveAmount(value) {
    return /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0;
}

const itemSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    amount: {
        type: String,
        required: true,
        trim: true,
        validate: {
            validator: hasPositiveAmount,
            message: 'Amount must be a positive whole number.',
        },
    },
    category: { type: String, required: true, enum: itemCategories },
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