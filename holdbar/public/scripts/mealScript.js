const tableBody = document.getElementById('mealsTableBody');
const searchInput = document.getElementById('search');
const searchButton = document.getElementById('searchBtn');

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
        const mealUrl = `/meal/${meal.mealId}`;

        const nameCell = document.createElement('td');
        const nameLink = document.createElement('a');
        nameLink.href = mealUrl;
        nameLink.textContent = meal.mealName;
        nameCell.appendChild(nameLink);

        const imageCell = document.createElement('td');
        const imageLink = document.createElement('a');
        imageLink.href = mealUrl;
        const img = document.createElement('img');
        img.src = meal.mealImage;
        img.alt = meal.mealName;
        img.style.maxWidth = '100px';
        img.style.maxHeight = '100px';
        imageLink.appendChild(img);
        imageCell.appendChild(imageLink);

        const ingredientsCell = document.createElement('td');
        ingredientsCell.textContent = meal.mealIngredients.map(mealIngredients => `${mealIngredients.name} ${mealIngredients.measure}`.trim())
            .join(', ');

        const categoryCell = document.createElement('td');
        categoryCell.textContent = meal.mealCategory;

        row.append(imageCell, nameCell, ingredientsCell, categoryCell);
        tableBody.appendChild(row);
    });
}

searchButton.addEventListener('click', () => {
    const name = searchInput.value.trim();
    if (name) {
        fetchMeals(`/api/meals/${encodeURIComponent(name)}`);
    } else {
        fetchMeals();
    }
});

fetchMeals();