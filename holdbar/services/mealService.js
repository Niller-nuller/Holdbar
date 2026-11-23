const mealRepo = require('../repository/mealRepo.js');

async function getMeals() {
    return mealRepo.getMeals();
}

module.exports = {getMeals};
