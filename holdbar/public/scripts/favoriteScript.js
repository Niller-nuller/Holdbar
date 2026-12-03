async function loadFavoriteIds() {
    const res = await fetch('/api/favorites', { credentials: 'include' });
    if (!res.ok) return new Set();
    const favs = await res.json();
    return new Set(favs.map((f) => f.mealId));
}

async function addFavorite(mealId) {
    const res = await fetch('/api/favorites', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealId }),
    });
    return res.ok || res.status === 409; // 409 means it was already a favorite
}

async function removeFavorite(mealId) {
    const res = await fetch(`/api/favorites/${encodeURIComponent(mealId)}`, {
        method: 'DELETE',
        credentials: 'include',
    });
    return res.ok;
}

// Heart button handler
async function toggleFavorite(mealId, favoriteIds) {
    if (favoriteIds.has(mealId)) {
        if (await removeFavorite(mealId)) favoriteIds.delete(mealId);
    } else {
        if (await addFavorite(mealId)) favoriteIds.add(mealId);
    }
    // re-render the heart: filled if favoriteIds.has(mealId)
}