const id = window.location.pathname.split('/').pop();
const favoriteBtn = document.getElementById('favoriteBtn');
let favoriteIds = new Set();

//dette er functionerne til at favorisere
function updateFavoriteButton() {
    favoriteBtn.textContent = favoriteIds.has(String(id))
        ? '★ Fjern fra favoritter'
        : '☆ Tilføj til favoritter';
}

favoriteBtn.addEventListener('click', async () => {
    favoriteBtn.disabled = true; // prevents double clicks while the request runs
    try {
        await toggleFavorite(id, favoriteIds);
        updateFavoriteButton();
    } finally {
        favoriteBtn.disabled = false;
    }
});

//her fra vises alle detaljerne til et måltid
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

(async () => {
    favoriteIds = await loadFavoriteIds();
    updateFavoriteButton();
})();

loadMeal();