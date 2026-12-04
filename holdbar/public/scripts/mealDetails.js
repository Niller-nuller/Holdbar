const id = window.location.pathname.split('/').pop();
const favoriteBtn = document.getElementById('favoriteBtn');
let favoriteIds = new Set();

//dette er functionerne til at favorisere
async function loadFavoriteIds() {
    const res = await fetch('/api/favorites', { credentials: 'include' });
    if (!res.ok) return new Set();
    const favs = await res.json();
    return new Set(favs.map((f) => String(f.mealId)));
}

async function addFavorite(mealId) {
    const res = await fetch('/api/favorites', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealId: String(mealId) }),
    });

    if (!res.ok) {
        const body = await res.text();
        console.error(`Add favorite failed ${res.status}`, body)
    }
    return res.ok || res.status === 409;
}

async function removeFavorite(mealId) {
    const res = await fetch(`/api/favorites/${encodeURIComponent(mealId)}`, {
        method: 'DELETE',
        credentials: 'include',
    });
    return res.ok;
}

async function toggleFavorite(mealId) {
    mealId = String(mealId);
    if (favoriteIds.has(mealId)) {
        if (await removeFavorite(mealId)) favoriteIds.delete(mealId);
    } else {
        if (await addFavorite(mealId)) favoriteIds.add(mealId);
    }
}

function updateFavoriteButton() {
    favoriteBtn.textContent = favoriteIds.has(String(id))
        ? '♥ Fjern fra favoritter'
        : '♡ Tilføj til favoritter';
}

favoriteBtn.addEventListener('click', async () => {
    favoriteBtn.disabled = true; // prevents double clicks while the request runs
    await toggleFavorite(id);
    updateFavoriteButton();
    favoriteBtn.disabled = false;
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