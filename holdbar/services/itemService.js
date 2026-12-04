const Item = require('../models/item');

function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function create(userId, name, amount, expirationDate) {
    const cleanName = validateIngredientName(name);
    try {
        return await Item.create({ cleanName, amount, expirationDate, owner: userId });
    } catch (error) {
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
        if (updates.name !== undefined) allowed.name = validateIngredientName(updates.name);
        if (updates.amount !== undefined) allowed.amount = updates.amount;
        if (updates.expirationDate !== undefined) {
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
function validateIngredientName(name) {
    const key = typeof name === 'string' ? name.trim().toLowerCase() : '';
    if (!Object.hasOwn(translations, key)) {
        throw createError(400, 'Unknown ingredient');
    }
    return key; // cleaned, lowercase name to store
}

module.exports = { create, getAllForUser, getOne, remove, update };