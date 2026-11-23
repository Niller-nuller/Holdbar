const axios = require('axios');

function createMealError(message, statusCode, cause) {
    const error = new Error(message, {cause});
    error.statusCode = statusCode;
    return error;
}

exports.fetchmeals = async () => {
    const url = process.env.URL;
    if (!url) {
        throw createMealError('The meal API URL is not configured', 500);
    }

    try {
        const parsedUrl = new URL(url);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
            throw new Error('Unsupported URL protocol');
        }
    } catch (error) {
        throw createMealError('The meal API URL must be a valid HTTP(S) URL', 500, error);
    }

    let response;
    try {
        response = await axios.get(url, {timeout: 5000});
    } catch (error) {
        const statusCode = error.response?.status === 404 ? 404 : 502;
        throw createMealError('Meal API lookup failed', statusCode, error);
    }

    if (!response.data || response.data.meals == null) {
        return [];
    }

    if (!Array.isArray(response.data.meals)) {
        throw createMealError('The meal API returned invalid data', 502);
    }

    return response.data.meals.map((meal) => {
        if (!meal || typeof meal !== 'object') {
            throw createMealError('The meal API returned invalid meal data', 502);
        }

        return {
            mealId: meal.idMeal,
            mealName: meal.strMeal,
            mealCategory: meal.strCategory,
            mealCountry: meal.strArea || meal.strCountry,
            mealInstructions: meal.strInstructions,
            mealImage: meal.strMealThumb,
            mealIngredients: extractIngredients(meal)
        };
    });
};

function extractIngredients(meal) {
    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
        const name = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];

        if (typeof name === 'string' && name.trim() !== '') {
            ingredients.push({
                name: name.trim(),
                measure: typeof measure === 'string' ? measure.trim() : ''
            });
        }
    }

    return ingredients;
}