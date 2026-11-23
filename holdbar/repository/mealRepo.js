const mealModel = require('../models/mealModel.js');

async function getMeals() {
    return mealModel.fetchmeals();
}

module.exports = {getMeals};
