const id = window.location.pathname.split('/').pop();

async function loadMeal() {
    try{
        const response = await fetch(`/api/meals/details/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        renderMeal(Array.isArray(data) ? data[0] : data);
    } catch (error) {
        console.error('Cannot fetch meal', error);
        document.getElementById('mealName').textContent = 'Meal not found!';
    }
}

function renderMeal(meal) {
    document.title = meal.mealName;
    document.getElementById('mealName').textContent = meal.mealName;
    document.getElementById('mealCategory').textContent = meal.mealCategory;
    document.getElementById('mealCountry').textContent = meal.mealCountry || 'Unknown';
    document.getElementById('mealInstructions').textContent = meal.mealInstructions;

    const image = document.getElementById('mealImage');
    image.src = meal.mealImage;
    image.alt = meal.mealName;

    const list = document.getElementById('mealIngredients');
    list.innerHTML = '';
    (meal.mealIngredients || []).forEach(ingredient => {
        const li = document.createElement('li');
        li.textContent = `${ingredient.name} ${ingredient.measure}`.trim();
        list.appendChild(li);
    });
}

loadMeal();