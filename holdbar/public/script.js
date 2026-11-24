const tableBody = document.getElementById('mealsTableBody');

async function fetchMeals(url = '/api/meals') {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status`);
        }
        const meals = await response.json();
        renderMeals(meals);
    } catch (error){
        console.error('Cannot fetch meals:', error);
        tableBody.innerHTML = `<tr><td colspan="3">Error fetching meals</td></tr>`;
    }
}

function renderMeals(meals) {
    tableBody.innerHTML = '';

    if (!meals || meals.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="3">No meals found</td></tr>`;
        return;
    }

    meals.forEach(meal => {
        const row = document.createElement('tr');
        const nameCell = document.createElement('td');
        nameCell.textContent = meal.mealName;
        const imageCell = document.createElement('img');
        imageCell.src = meal.mealImage;
        imageCell.alt = meal.mealName;
        imageCell.style.maxWidth = '100px';
        imageCell.style.maxHeight = '100px';
        const ingredientsCell = document.createElement('td');
        ingredientsCell.textContent = meal.mealIngredients.map(mealIngredients => `${mealIngredients.name} ${mealIngredients.measure}`.trim())
            .join(', ');
        const categoryCell = document.createElement('td');
        categoryCell.textContent = meal.mealCategory;

        row.append(imageCell, nameCell, ingredientsCell, categoryCell);
        tableBody.appendChild(row);
    });
}

fetchMeals();