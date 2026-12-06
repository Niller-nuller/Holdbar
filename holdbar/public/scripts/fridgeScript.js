const userFridgeTable = document.getElementById('userFridgeTable');
const showAddItemBtn = document.getElementById('showAddItemBtn');
const cancelAddItemBtn = document.getElementById('cancelAddItemBtn');
const addItemView = document.getElementById('addItemView');
const addItemForm = document.getElementById('addItemForm');
const addItemError = document.getElementById('addItemError');
const submitBtn = document.getElementById('submitItemBtn');
const categoryInput = document.getElementById('itemCategory');
let fridgeItems = [];

const categoryFilterElement = document.getElementById('categoryFilter');

categoryFilterElement.addEventListener('change', () => renderItems(fridgeItems));

async function fetchItems(url = '/api/items/'){
    try{
        const response = await fetch(url);
        if(!response.ok){
            throw new Error('HTTP error! status');
        }
        const items = await response.json();
        fridgeItems = items;
        renderItems(items);
    } catch(error){
        console.error('Cannot fetch fridge items', error);
        userFridgeTable.innerHTML = `<tr><td colspan="3">Error fetching user items</td></tr>`;
    }
}

function renderItems(items){
    userFridgeTable.innerHTML = '';
    const filteredItems = categoryFilterElement.value
        ? items.filter(item => (item.category || 'Andet') === categoryFilterElement.value)
        : items;

    if(filteredItems.length === 0){
        const message = categoryFilterElement.value ? 'Ingen varer i denne kategori' : 'Ingen varer fundet';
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
        date.textContent = item.expirationDate
        ? new Date(item.expirationDate).toLocaleDateString('da-DK')
            :'';

        const actionCell = document.createElement('td');
        actionCell.className = 'actionCell';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'editButton';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => editItem(item));

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'deleteButton';
        deleteButton.textContent = 'Remove Item';
        deleteButton.addEventListener('click', () => deleteItem(item._id));

        actionCell.append(editButton, deleteButton);
        row.append(nameCell, amountCell, date, actionCell);
        userFridgeTable.appendChild(row);
    });
}
let editingId = null;

// 1. Called by the Edit button on a row
function editItem(item) {
    editingId = item._id;

    document.getElementById('itemName').value = item.name ?? '';
    document.getElementById('itemAmount').value = item.amount ?? '';
    categoryInput.value = item.category ?? 'Andet';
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

    const newItem = {
        name: document.getElementById('itemName').value.trim(),
        amount: document.getElementById('itemAmount').value.trim(),
        category: categoryInput.value.trim(),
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