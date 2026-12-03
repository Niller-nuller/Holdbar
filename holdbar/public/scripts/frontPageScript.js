let userFridgeTable = document.getElementById('userFridgeTable');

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
        row.appendChild(nameCell);
        row.appendChild(amountCell);
        row.appendChild(date);
        userFridgeTable.appendChild(row);
    })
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
    } catch (error) {
        console.error('Cannot add item', error);
        addItemError.textContent = 'Kunne ikke gemme varen. Prøv igen.';
    }
});
fetchItems();