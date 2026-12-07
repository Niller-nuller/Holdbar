const mealService = require('../services/mealService.js');

async function sendMealResponse(res, action) {
    try {
        const result = await action();
        return res.status(200).json(result);
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
        const message = error.message || 'Failed to retrieve meals';
        console.error(`Meal request failed (${statusCode}): ${message}`);
        return res.status(statusCode).json({error: message});
    }
}

function getMeals(req, res) {
    return sendMealResponse(res, () => mealService.getMeals());
}
function getMealsByName(req, res) {
    return sendMealResponse(res, () => mealService.getMealsByName(req.params.name));
}
function getMealsByCategory(req, res) {
    return sendMealResponse(res, () => mealService.getMealsByCategory(req.params.category));
}
function getMealDetails(req, res) {
    return sendMealResponse(res, () => mealService.getMealDetails(req.params.id));
}
function getMealBasedOnFridge(req, res){
    return sendMealResponse(res, () => mealService.getMealsBasedOnFridge(req.user._id));
}
function getTranslation(req, res) {
    return sendMealResponse(res, () => mealService.getTranslation());
}

module.exports = {getMeals, getMealsByName, getMealsByCategory, getMealDetails, getMealBasedOnFridge, getTranslation};
