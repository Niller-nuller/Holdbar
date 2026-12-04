const Item = require('../models/item');

function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function validateAmount(amount) {
    const count = typeof amount === 'number' ? amount
        : typeof amount === 'string' && /^\d+$/.test(amount) ? Number(amount)
            : NaN;
    if (!Number.isSafeInteger(count) || count <= 0) {
        throw createError(400, 'Amount must be a positive whole number of units.');
    }
}

function dateInCopenhagen(date) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Copenhagen',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    return `${values.year}-${values.month}-${values.day}`;
}

function validateExpirationDate(expirationDate) {
    const date = new Date(expirationDate);
    if (Number.isNaN(date.getTime())) {
        throw createError(400, 'Expiration date must be a valid date.');
    }
    if (dateInCopenhagen(date) < dateInCopenhagen(new Date())) {
        throw createError(400, 'Expiration date cannot be in the past.');
    }
}

async function create(userId, name, amount, category, expirationDate) {
    try {
        validateAmount(amount);
        validateExpirationDate(expirationDate);
        return await Item.create({ name, amount, category, expirationDate, owner: userId });
    } catch (error) {
        if (error.status) throw error;
        if (error.name === 'ValidationError') {
            throw createError(400, error.message);
        }
        throw createError(500, 'Failed to create item');
    }
}

async function getAllForUser(userId) {
    try {
        return await Item.find({ owner: userId }).sort({ expirationDate: 1 });
    } catch (error) {
        throw createError(500, 'Failed to fetch items');
    }
}

async function getOne(userId, itemId) {
    try {
        const item = await Item.findOne({ _id: itemId, owner: userId });
        if (!item) throw createError(404, 'Item not found');
        return item;
    } catch (error) {
        if (error.status) throw error;
        if (error.name === 'CastError') throw createError(404, 'Item not found');
        throw createError(500, 'Failed to fetch item');
    }

}

async function remove(userId, itemId) {
    try {
        const item = await Item.findOneAndDelete({ _id: itemId, owner: userId });
        if (!item) throw createError(404, 'Item not found');
        return item;
    } catch (error) {
        if (error.status) throw error;
        if (error.name === 'CastError') throw createError(404, 'Item not found');
        throw createError(500, 'Failed to delete item');
    }
}

async function update(userId, itemId, updates) {
    try{
        const allowed = {};
        if (updates.name !== undefined) allowed.name = updates.name;
        if (updates.amount !== undefined) {
            validateAmount(updates.amount);
            allowed.amount = updates.amount;
        }
        if (updates.category !== undefined) allowed.category = updates.category;
        if (updates.expirationDate !== undefined) {
            validateExpirationDate(updates.expirationDate);
            allowed.expirationDate = updates.expirationDate;
            allowed.expiryNotifiedAt = null;
        }


        const item = await Item.findOneAndUpdate({ _id: itemId, owner: userId }, allowed, { new: true, runValidators: true });
        if (!item) throw createError(404, 'Item not found');
        return item;
    } catch (error) {
        if (error.status) throw error;
        if (error.name === 'CastError') throw createError(404, 'Item not found');
        if (error.name === 'ValidationError') throw createError(400, error.message);
        throw createError(500, 'Failed to update item');
    }
}

module.exports = { create, getAllForUser, getOne, remove, update };