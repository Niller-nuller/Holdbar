const Favorite = require('../models/Favorite');
const mealService = require('./mealService');

function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function add(userId, mealId) {
    console.log('add args:', arguments.length, typeof userId, typeof mealId, mealId);
    if (typeof mealId !== 'string' || !mealId.trim()) {
        throw createError(400, 'mealId is required');
    }

    let meal
    try{
        [meal] = await mealService.getMealDetails(mealId);
        console.log('meal from lookup:', meal);
    } catch (error) {
        if (error.statusCode) throw createError(error.statusCode, error.message);
        throw createError(502, 'Meal API is unavailable');
    }

    try {
        return await Favorite.create({
            owner: userId,
            mealId: meal.mealId,
            name: meal.mealName,
            thumbnail: meal.mealImage,
        })
    } catch (error) {
        if (error.code == 11000) throw createError(409, 'Already a favorite');
        if (error.name == 'validationError') throw createError(400, error.message);
        console.error('favorite add failed:', error);
        throw createError(500, 'Failed to add favorite');
    }
}

async function getAllForUser(userId) {
    try {
        return await Favorite.find({ owner: userId }).sort({ createdAt: -1});
    } catch (error) {
        throw createError(500, 'Failed to fetch favorites');
    }
}

async function remove(userId, mealId) {
    try {
        const fav = await Favorite.findOneAndDelete({ owner: userId, mealId });
        if (!fav) throw createError(404, 'Favorite not found');
        return fav;
    } catch (error) {
        if (error.status) throw error;
        throw createError(500, 'Failed to remove favorite');
    }
}

module.exports = { add, getAllForUser, remove };