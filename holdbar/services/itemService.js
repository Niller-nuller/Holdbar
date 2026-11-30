const Item = require('../models/item');

function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function create(userId, name, expirationDate) {
    try {
        return await Item.create({ name, expirationDate, owner: userId });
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

module.exports = { create, getAllForUser, getOne, remove };