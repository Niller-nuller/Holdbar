const mealRepo = require('../repository/mealRepo.js');

async function getMeals() {
    return mealRepo.getMeals();
}

async function getMealsByName(name) {
    const matches = await mealRepo.getMealsByName(name);

    if (matches.length === 0) {
        const error = new Error(`No meals found matching "${name.trim()}"`);
        error.statusCode = 404;
        throw error;
    }

    return matches;
}

module.exports = {getMeals, getMealsByName};
