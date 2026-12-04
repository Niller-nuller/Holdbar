const tableBody = document.getElementById('favouritesTableBody');

async function fetchFavourites() {
    try {
        const response = await fetch('/api/favourites');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        renderFavourites(await response.json());
    } catch (error) {
        console.error('Cannot fetch favourites:', error);
        tableBody.innerHTML = '<tr><td colspan="4">Error fetching favourites</td></tr>';
    }
}

function renderFavourites(meals) {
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

fetchFavourites();