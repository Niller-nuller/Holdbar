const userFridgeTable = document.getElementById('userFridgeTable');
const showAddItemBtn = document.getElementById('showAddItemBtn');
const cancelAddItemBtn = document.getElementById('cancelAddItemBtn');
const addItemView = document.getElementById('addItemView');
const addItemForm = document.getElementById('addItemForm');
const addItemError = document.getElementById('addItemError');
const submitBtn = document.getElementById('submitItemBtn');
const itemExpiryInput = document.getElementById('itemExpiry');

function formatLocalDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

itemExpiryInput.min = formatLocalDate(new Date());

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
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => editItem(item));
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Remove Item';
        deleteButton.addEventListener('click', () => deleteItem(item._id));

        row.append(nameCell, amountCell, categoryCell, date, editButton, deleteButton);
        userFridgeTable.appendChild(row);
    });
}
let editingId = null;

// 1. Called by the Edit button on a row
function editItem(item) {
    editingId = item._id;

    document.getElementById('itemName').value = item.name ?? '';
    document.getElementById('itemAmount').value = item.amount ?? '';
    document.getElementById('itemCategory').value = item.category ?? '';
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

fetchItems()