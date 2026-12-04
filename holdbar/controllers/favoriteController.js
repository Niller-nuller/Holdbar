const favoriteService = require('../services/favoriteService');

function handleError(res, error) {
    const status = error.status || error.statusCode || 500;
    res.status(status).json({ error: error.message });
}

async function addFavorite(req, res) {
    try {
        console.log('body:', req.body, 'mealId:', typeof req.body?.mealId);
        const fav = await favoriteService.add(req.user._id, req.body.mealId);
        res.status(201).json(fav);
    } catch (err) {
        handleError(res, err);
    }
}

async function getFavorites(req, res) {
    try {
        const fav = await favoriteService.getAllForUser(req.user._id);
        res.status(200).json(fav);
    } catch (err) {
        handleError(res, err);
    }
}

async function removeFavorite(req, res) {
    try {
        await favoriteService.remove(req.user._id, req.params.mealId);
        res.status(204).send();
    } catch (err) {
        handleError(res, err);
    }
}

module.exports = { addFavorite, getFavorites, removeFavorite };