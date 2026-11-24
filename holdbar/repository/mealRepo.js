const mealModel = require('../models/mealModel.js');

async function getMeals() {
    return mealModel.fetchmeals();
}

async function getMealsByName(name) {
    const meals = await mealModel.fetchmeals();
    return meals.filter((meal) =>
        typeof meal.mealName === 'string'
        && meal.mealName.toLowerCase().includes(name.trim().toLowerCase())
    );
}

module.exports = {getMeals, getMealsByName};
