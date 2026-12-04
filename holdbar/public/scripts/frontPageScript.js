const userFridgeTable = document.getElementById('userFridgeTable');
const userMealsTable = document.getElementById('userMealsTable');
const toggleViewBtn = document.getElementById('toggleViewBtn');
const fridgeView = document.getElementById('fridgeView');
const mealsView = document.getElementById('mealsView');

async function fetchItems(url = '/api/items/'){
    try{
        const response = await fetch(url);
        if(!response.ok){
            throw new Error('HTTP error! status');
        }
        const items = await response.json();
        await renderItems(items);
    } catch(error){
        console.error('Cannot fetch fridge items', error);
        userFridgeTable.innerHTML = `<tr><td colspan="4">Error fetching user items</td></tr>`;
    }
}

async function renderItems(items){
    userFridgeTable.innerHTML = '';

    if(!userFridgeTable || items.length === 0){
        userFridgeTable.innerHTML = `<tr><td colspan="4">No fridage vares found</td></tr>`;
        return;
    }
    items.forEach(item => {
        const row = document.createElement('tr');

        const nameCell = document.createElement('td');
        nameCell.textContent = item.name;
        const amountCell = document.createElement('td');
        amountCell.textContent = `${item.amount} stk.`;
        const categoryCell = document.createElement('td');
        categoryCell.textContent = item.category;
        const date = document.createElement('td');
        date.textContent = item.expirationDate.split('T')[0];
        row.append(nameCell, amountCell, categoryCell, date);
        userFridgeTable.appendChild(row);
    });
}
async function fetchUserMeals(url = '/api/meals/suggestions'){
    try{
        const response = await fetch(url);

        if(!response.ok){
            throw new Error('HTTP error! status');
        }
        const userMeals = await response.json();
        await renderUserMeals(userMeals);
    }catch(error){
        console.error('Cannot fetch meals', error);
        userFridgeTable.innerHTML = `<tr><td colspan="3">Error fetching user meals</td></tr>`;
    }
}
async function renderUserMeals(userMeals){
    userMealsTable.innerHTML = '';

    if(!userMealsTable || userMeals.length === 0){
        userMealsTable.innerHTML = `<tr><td colspan="3">No meals found for fridge vares</td></tr>`;
        return;
    }
    userMeals.forEach(meal => {
        const row = document.createElement('tr');
        const nameCell = document.createElement('td');
        nameCell.textContent = meal.mealName;
        const ingredientsCell = document.createElement('td');
        ingredientsCell.textContent = meal.missing.length === 0
            ? 'U have all you need'
            : `Missing: ${meal.missing.length} ingredients`;
        const img = document.createElement('img');
        img.src = meal.mealImage;
        img.alt = meal.mealName;
        img.style.maxWidth = '100px';
        img.style.maxHeight = '100px';
        row.append(img, nameCell, ingredientsCell);
        userMealsTable.appendChild(row);
    });

}

const showAddItemBtn = document.getElementById('showAddItemBtn');
const cancelAddItemBtn = document.getElementById('cancelAddItemBtn');
const addItemView = document.getElementById('addItemView');
const addItemForm = document.getElementById('addItemForm');
const addItemError = document.getElementById('addItemError');
const itemExpiryInput = document.getElementById('itemExpiry');

function formatLocalDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

itemExpiryInput.min = formatLocalDate(new Date());

function openAddView() {
    addItemView.hidden = false;
    showAddItemBtn.hidden = true;
    document.getElementById('itemName').focus();
}

function closeAddView() {
    addItemForm.reset();
    addItemError.textContent = '';
    addItemView.hidden = true;
    showAddItemBtn.hidden = false;
}

showAddItemBtn.addEventListener('click', openAddView);
cancelAddItemBtn.addEventListener('click', closeAddView);

addItemForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // stops the page from reloading
    const amount = document.getElementById('itemAmount').value.trim();
    const numericAmount = Number(amount);
    if (!Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
        addItemError.textContent = 'Antallet skal være et positivt helt tal.';
        return;
    }
    if (itemExpiryInput.value < itemExpiryInput.min) {
        addItemError.textContent = 'Udløbsdatoen må ikke være i fortiden.';
        return;
    }

    const newItem = {
        name: document.getElementById('itemName').value.trim(),
        amount,
        category: document.getElementById('itemCategory').value,
        expirationDate: document.getElementById('itemExpiry').value
    };

    try {
        const response = await fetch('/api/items/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newItem)
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        closeAddView();
        await fetchItems(); // reload the table so the new item appears
        if (!mealsView.hidden) {
            await fetchUserMeals(); // meals are on screen, so update them too
        }
    } catch (error) {
        console.error('Cannot add item', error);
        addItemError.textContent = 'Kunne ikke gemme varen. Prøv igen.';
    }
});
function toggleView() {
    const showingFridge = !fridgeView.hidden;

    fridgeView.hidden = showingFridge;
    mealsView.hidden = !showingFridge;
    showAddItemBtn.hidden = showingFridge;

    toggleViewBtn.textContent = showingFridge ? 'Vis køleskab' : 'Vis retter';

    if (showingFridge) {
        // we just switched TO the meals view
        closeAddView();
        userMealsTable.innerHTML = `<tr><td colspan="2">Loading...</td></tr>`;
        fetchUserMeals();
    }
}

toggleViewBtn.addEventListener('click', toggleView);
fetchItems();