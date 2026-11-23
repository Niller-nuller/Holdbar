const mealService = require('../services/mealService.js');

async function getMeals(req, res) {
    try {
        const meals = await mealService.getMeals();
        res.status(200).json(meals);
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
        const message = error.message || 'Failed to retrieve meals';
        console.error(`Meal request failed (${statusCode}): ${message}`);
        res.status(statusCode).json({error: message});
    }
}

async function getMealsByName(req, res) {
    try {
        const meals = await mealService.getMealsByName(req.params.name);
        res.status(200).json(meals);
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
        const message = error.message || 'Failed to retrieve meals';
        console.error(`Meal request failed (${statusCode}): ${message}`);
        res.status(statusCode).json({error: message});
    }
}

async function getMealsByCategory(req, res) {
    try {
        const meals = await mealService.getMealsByCategory(req.params.category);
        res.status(200).json(meals);
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
        const message = error.message || 'Failed to retrieve meals';
        console.error(`Meal request failed (${statusCode}): ${message}`);
        res.status(statusCode).json({error: message});
    }
}

module.exports = {getMeals, getMealsByName, getMealsByCategory};
