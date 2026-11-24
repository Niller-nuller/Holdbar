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

async function getMealsByCategory(category) {
    const meals = await mealModel.fetchmeals();
    const normalizedCategory = category.trim().toLowerCase();

    return meals.filter((meal) =>
        typeof meal.mealCategory === 'string'
        && meal.mealCategory.toLowerCase() === normalizedCategory
    );
}

async function getMealById(id) {
    const meals = await mealModel.fetchMealById(id);
    return meals[0];
}

module.exports = {getMeals, getMealsByName, getMealsByCategory, getMealById};
