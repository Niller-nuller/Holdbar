const userFridgeTable = document.getElementById('userFridgeTable');
const userMealsTable = document.getElementById('userMealsTable');
const toggleViewBtn = document.getElementById('toggleViewBtn');
const fridgeView = document.getElementById('fridgeView');
const mealsView = document.getElementById('mealsView');
const categoryFilter = document.getElementById('categoryFilter');
const categoryFilterLabel = document.getElementById('categoryFilterLabel');
const categoryInput = document.getElementById('itemCategory');
let fridgeItems = [];

categoryFilter.addEventListener('change', () => renderItems(fridgeItems));

async function fetchItems(url = '/api/items/'){
    try{
        const response = await fetch(url);
        if(!response.ok){
            throw new Error('HTTP error! status');
        }
        const items = await response.json();
        fridgeItems = items;
        await renderItems(items);
    } catch(error){
        console.error('Cannot fetch fridge items', error);
        userFridgeTable.innerHTML = `<tr><td colspan="3">Error fetching user items</td></tr>`;
    }
}

async function renderItems(items){
    userFridgeTable.innerHTML = '';
    const filteredItems = categoryFilter.value
        ? items.filter(item => (item.category || 'Andet') === categoryFilter.value)
        : items;

    if(filteredItems.length === 0){
        const message = categoryFilter.value ? 'Ingen varer i denne kategori' : 'Ingen varer fundet';
        userFridgeTable.innerHTML = `<tr><td colspan="3">${message}</td></tr>`;
        return;
    }
    filteredItems.forEach(item => {
        const row = document.createElement('tr');

        const nameCell = document.createElement('td');
        nameCell.textContent = item.name;
        const categoryText = document.createElement('small');
        categoryText.textContent = item.category || 'Andet';
        nameCell.appendChild(document.createElement('br'));
        nameCell.appendChild(categoryText);
        const amountCell = document.createElement('td');
        amountCell.textContent = item.amount;
        const date = document.createElement('td');
        date.textContent = item.expirationDate;
        row.appendChild(nameCell);
        row.appendChild(amountCell);
        row.appendChild(date);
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
    const newItem = {
        name: document.getElementById('itemName').value.trim(),
        amount: document.getElementById('itemAmount').value.trim(),
        category: categoryInput.value,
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
    categoryFilter.hidden = showingFridge;
    categoryFilterLabel.hidden = showingFridge;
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