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
    if (!res.ok && res.status !== 409) {
        console.error(`Add favorite failed ${res.status}`, await res.text());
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

async function toggleFavorite(mealId, favoriteIds) {
    mealId = String(mealId);
    if (favoriteIds.has(mealId)) {
        if (await removeFavorite(mealId)) favoriteIds.delete(mealId);
    } else {
        if (await addFavorite(mealId)) favoriteIds.add(mealId);
    }
}