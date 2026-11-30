const item = require('../models/item')

function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}


async function create(name, expirationDate) {
    try {
        const newItem = new item({ name, expirationDate });
        await newItem.save();
        return newItem;
    } catch (error) {
        if (error.name === 'ValidationError') {
            throw createError(400, error.message);
        }
       createError(500, 'failed to create item');
    }
}

async function AllItems(req, res) {
    try {
        return await item.find();
    } catch (error) {
        throw createError(500, 'failed to get items');
    }
}

module.exports = {
    create,
    AllItems,
}