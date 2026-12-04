const tableBody = document.getElementById('favoritesTableBody');

async function fetchFavorites() {
    try {
        const response = await fetch('/api/favorites', {credentials: 'include'});
        if(!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const favs = await response.json();

        const meals = await Promise.all(favs.map(fetchMealDetails));
        renderMeals(meals);
    } catch (error) {
        console.error('Cannot fetch favorites', error);
        tableBody.innerHTML = '<tr><td colspan="4">Error fetching favourites</td></tr>';
    }
}

async function fetchMealDetails(fav) {
    const fallback = {
        mealId: fav.mealId,
        mealName: fav.name,
        mealImage: fav.thumbnail,
        mealCategory: '',
        mealIngredients: []
    };

    try {
        const res = await fetch(`/api/meals/details/${encodeURIComponent(fav.mealId)}`);
        if(!res.ok) return fallback;
        const data = await res.json();
        return Array.isArray(data) ? data[0] : data;
    } catch {
        return fallback;
    }
}

function renderMeals(meals) {
    tableBody.innerHTML = '';
    if (!meals || meals.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4">Ingen favoritter endnu</td></tr>';
        return;
    }

    meals.forEach(meal => {
        const row = document.createElement('tr');
        const mealUrl = `/meal/${meal.mealId}`;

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

        const nameCell = document.createElement('td');
        const nameLink = document.createElement('a');
        nameLink.href = mealUrl;
        nameLink.textContent = meal.mealName;
        nameCell.appendChild(nameLink);

        const ingredientsCell = document.createElement('td');
        ingredientsCell.textContent = (meal.mealIngredients || [])
            .map(i => `${i.name} ${i.measure}`.trim())
            .join(', ');

        const categoryCell = document.createElement('td');
        categoryCell.textContent = meal.mealCategory;

        row.append(imageCell, nameCell, ingredientsCell, categoryCell);
        tableBody.appendChild(row);
    });
}

fetchFavorites();