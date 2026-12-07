const tableBody = document.getElementById('mealsTableBody');
const searchInput = document.getElementById('search');
const searchButton = document.getElementById('searchBtn');
const categoryButton = document.getElementById('categoryBtn');
const categoryMenu = document.getElementById('category-list');
let favoriteIds = new Set();

async function fetchMeals(url = '/api/meals') {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status`);
        }
        const meals = await response.json();
        if (url === '/api/meals' && categoryMenu.children.length === 0) {
            buildCategoryMenu(meals);
        }
        renderMeals(meals);
    } catch (error){
        console.error('Cannot fetch meals:', error);
        tableBody.innerHTML = `<tr><td colspan="5">Error fetching meals</td></tr>`;
    }
}

function renderMeals(meals) {
    tableBody.innerHTML = '';
    const ingredientsCell = document.createElement('td');
    ingredientsCell.className = 'hide-sm';

    if (!meals || meals.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5">No meals found</td></tr>`;
        return;
    }

    meals.forEach(meal => {
        const row = document.createElement('tr');
        const mealUrl = `/meal/${meal.mealId}`;
        const mealId = meal.mealId;

        const favoriteCell = document.createElement('td');
        const favButton = document.createElement('button');
        favButton.type = 'button';
        favButton.className = 'fav-btn';
        const updateFavButton = () => {
            const isFav = favoriteIds.has(mealId);
            favButton.textContent = isFav ? '★' : '☆';
            favButton.title = isFav ? 'Fjern fra favoritter' : 'Tilføj til favoritter';
            favButton.classList.toggle('active', isFav);
        };
        updateFavButton();
        favButton.addEventListener('click', async () => {
            favButton.disabled = true;
            await toggleFavorite(mealId, favoriteIds);
            updateFavButton();
            favButton.disabled = false;
        });
        favoriteCell.appendChild(favButton);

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
        ingredientsCell.className = 'hide-sm';
        ingredientsCell.textContent = meal.mealIngredients
            .map(mealIngredients => `${mealIngredients.name} ${mealIngredients.measure}`.trim())
            .join(', ');

        const categoryCell = document.createElement('td');
        categoryCell.textContent = meal.mealCategory;

        row.append(favoriteCell, imageCell, nameCell, ingredientsCell, categoryCell);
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

function buildCategoryMenu(meals) {
    const categories = [...new Set(meals.map(m => m.mealCategory).filter(Boolean))].sort();

    addCategoryItem('Alle', () => {
        categoryButton.textContent = 'Kategori';
        fetchMeals();
    });

    categories.forEach(category => {
        addCategoryItem(category, () => {
            categoryButton.textContent = `${category}`;
            fetchMeals(`/api/meals/category/${encodeURIComponent(category)}`);
        });
    });
}

function addCategoryItem(text, onSelect) {
    const li = document.createElement('li');
    li.textContent = text;
    li.addEventListener('click', () => {
        onSelect();
        categoryMenu.hidden = true;
    });
    categoryMenu.appendChild(li);
}

categoryButton.addEventListener('click', (event) => {
    event.stopPropagation();
    categoryMenu.hidden = !categoryMenu.hidden;
});

document.addEventListener('click', (event) => {
    categoryMenu.hidden = true;
});

(async () => {
    favoriteIds = await loadFavoriteIds();
    fetchMeals();
})();