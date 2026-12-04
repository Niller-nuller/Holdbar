const userFridgeTable = document.getElementById('userFridgeTable');
const showAddItemBtn = document.getElementById('showAddItemBtn');
const cancelAddItemBtn = document.getElementById('cancelAddItemBtn');
const addItemView = document.getElementById('addItemView');
const addItemForm = document.getElementById('addItemForm');
const addItemError = document.getElementById('addItemError');
const submitBtn = document.getElementById('submitItemBtn');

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
        userFridgeTable.innerHTML = `<tr><td colspan="3">Error fetching user items</td></tr>`;
    }
}

async function renderItems(items){
    userFridgeTable.innerHTML = '';

    if(!userFridgeTable || items.length === 0){
        userFridgeTable.innerHTML = `<tr><td colspan="3">No fridage vares found</td></tr>`;
        return;
    }
    items.forEach(item => {
        const row = document.createElement('tr');

        const nameCell = document.createElement('td');
        nameCell.textContent = item.name;
        const amountCell = document.createElement('td');
        amountCell.textContent = item.amount;
        const date = document.createElement('td');
        date.textContent = item.expirationDate;
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => editItem(item));
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Remove Item';
        deleteButton.addEventListener('click', () => deleteItem(item._id));

        row.append(nameCell, amountCell, date, editButton, deleteButton);
        userFridgeTable.appendChild(row);
    });
}
let editingId = null;

// 1. Called by the Edit button on a row
function editItem(item) {
    editingId = item._id;

    document.getElementById('itemName').value = item.name ?? '';
    document.getElementById('itemAmount').value = item.amount ?? '';
    document.getElementById('itemExpiry').value = item.expirationDate
        ? item.expirationDate.split('T')[0] // date inputs need YYYY-MM-DD
        : '';

    submitBtn.textContent = 'Opdater'; // optional: show the user they're editing
    openAddView();
}

async function deleteItem(id) {
    if (!confirm('Slet denne vare?')) return;

    try {
        const response = await fetch(`/api/items/${id}`, { method: 'DELETE' });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        await fetchItems();
    } catch (error) {
        console.error('Cannot delete item', error);
    }
}

function openAddView() {
    addItemView.hidden = false;
    showAddItemBtn.hidden = true;
    document.getElementById('itemName').focus();
}

function closeAddView() {
    editingId = null;
    submitBtn.textContent = 'Gem';
    addItemForm.reset();
    addItemError.textContent = '';
    addItemView.hidden = true;
    showAddItemBtn.hidden = false;
}

showAddItemBtn.addEventListener('click', openAddView);
cancelAddItemBtn.addEventListener('click', closeAddView);

addItemForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = document.getElementById('itemName').value.trim().toLowerCase();


    if (!knownIngredients.includes(name)) {
        addItemError.textContent = 'Vælg en vare fra listen.';
        return;
    }
    const newItem = {
        name,
        amount: document.getElementById('itemAmount').value.trim(),
        expirationDate: document.getElementById('itemExpiry').value
    };

    const url = editingId ? `/api/items/${editingId}` : '/api/items/';
    const method = editingId ? 'PATCH' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newItem)
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        closeAddView();
        await fetchItems();
    } catch (error) {
        console.error('Cannot save item', error);
        addItemError.textContent = 'Kunne ikke gemme varen. Prøv igen.';
    }
});
let knownIngredients = [];

async function loadIngredients() {
    try {
        const response = await fetch('/api/items/ingredients');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        knownIngredients = await response.json();

        const list = document.getElementById('ingredientOptions');
        knownIngredients.forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            list.appendChild(option);
        });
    } catch (error) {
        console.error('Cannot load ingredients', error);
    }
}
fetchItems();
loadIngredients();