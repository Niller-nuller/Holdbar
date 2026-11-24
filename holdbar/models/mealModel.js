const axios = require('axios');

function createMealError(message, statusCode, cause) {
    const error = new Error(message, {cause});
    error.statusCode = statusCode;
    return error;
}

function getMealApiUrl() {
    const url = process.env.URL;
    if (!url) {
        throw createMealError('The meal API URL is not configured', 500);
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(url);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
            throw new Error('Unsupported URL protocol');
        }
    } catch (error) {
        throw createMealError('The meal API URL must be a valid HTTP(S) URL', 500, error);
    }

    return parsedUrl;
}

function createMealLookupUrl(id) {
    const url = getMealApiUrl();
    const lookupPath = url.pathname.replace(/\/search\.php$/, '/lookup.php');

    if (lookupPath === url.pathname) {
        throw createMealError('The meal API URL must use the meal search endpoint', 500);
    }

    url.pathname = lookupPath;
    url.search = '';
    url.searchParams.set('i', id);
    return url;
}

async function fetchMeals(url) {
    let response;
    try {
        response = await axios.get(url.toString(), {timeout: 5000});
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

        return mapMeal(meal);
    });
}

function mapMeal(meal) {
    return {
        mealId: meal.idMeal,
        mealName: meal.strMeal,
        mealCategory: meal.strCategory,
        mealCountry: meal.strArea || meal.strCountry,
        mealInstructions: meal.strInstructions,
        mealImage: meal.strMealThumb,
        mealIngredients: extractIngredients(meal)
    };
}

exports.fetchmeals = async () => fetchMeals(getMealApiUrl());
exports.fetchMealById = async (id) => fetchMeals(createMealLookupUrl(id));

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