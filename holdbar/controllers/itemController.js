const itemService = require('../services/itemService');

function handleError(res, error) {
    const status = error.status || 500;
    res.status(status).json({ error: error.message });
}

async function createItem(req, res) {
    try {
        const { name, amount, category, expirationDate } = req.body;
        const item = await itemService.create(req.user._id, name, amount, expirationDate, category);
        res.status(201).json(item);
    } catch (err) {
        handleError(res, err);
    }
}

async function getItems(req, res) {
    try {
        const items = await itemService.getAllForUser(req.user._id);
        res.status(200).json(items);
    } catch (err) {
        handleError(res, err);
    }
}

async function getItem(req, res) {
    try {
        const item = await itemService.getOne(req.user._id, req.params.id);
        res.status(200).json(item);
    } catch (err) {
        handleError(res, err);
    }
}

async function deleteItem(req, res) {
    try {
        await itemService.remove(req.user._id, req.params.id);
        res.status(204).send();
    } catch (err) {
        handleError(res, err);
    }
}
async function updateItem(req, res) {
    try {
        const { name, amount, category, expirationDate } = req.body;
        const item = await itemService.update(req.user._id, req.params.id, { name, amount, category, expirationDate });
        res.status(200).json(item);
    } catch (err) {
        handleError(res, err);
    }
}

module.exports = { createItem, getItems, getItem, deleteItem, updateItem };