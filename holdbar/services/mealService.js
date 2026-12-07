const mealRepo = require('../repository/mealRepo.js');
const itemService = require('./itemService');
const translations = require('../middelwares/translation.js');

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

async function getMealsByCategory(category) {
    const matches = await mealRepo.getMealsByCategory(category);

    if (matches.length === 0) {
        const error = new Error(`No meals found in category "${category.trim()}"`);
        error.statusCode = 404;
        throw error;
    }

    return matches;
}

async function getMealDetails(id) {
    const meal = await mealRepo.getMealById(id);

    if (!meal) {
        const error = new Error(`No meal found with ID "${id}"`);
        error.statusCode = 404;
        throw error;
    }

    return [meal];
}
const normalize = (text) => {
    const key = text.trim().toLowerCase();
    return translations[key] ?? key;
};

async function getMealsBasedOnFridge(userId){
    const [items, meals] = await Promise.all([
        itemService.getAllForUser(userId),
        mealRepo.getMeals()
    ]);

    const now = new Date();
    const have = new Set(
        items
            .filter(item => new Date(item.expirationDate) >= now)
            .map(item => normalize(item.name))
    );

    return meals
        .map(meal => {
            const names = meal.mealIngredients.map(ing => normalize(ing.name));
            return {
                mealId: meal.mealId,
                mealName: meal.mealName,
                mealImage: meal.mealImage,
                matched: names.filter(name => have.has(name)),
                missing: names.filter(name => !have.has(name))
            };
        })
        .filter(meal => meal.matched.length > 0)
        .sort((a, b) =>
            a.missing.length - b.missing.length ||
            b.matched.length - a.matched.length
        );
}

async function getTranslation() {
    return translations;
}

module.exports = {getMeals, getMealsByName, getMealsByCategory, getMealDetails, getMealsBasedOnFridge, getTranslation};
