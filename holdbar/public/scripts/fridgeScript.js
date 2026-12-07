const userFridgeTable = document.getElementById('userFridgeTable');
const showAddItemBtn = document.getElementById('showAddItemBtn');
const cancelAddItemBtn = document.getElementById('cancelAddItemBtn');
const addItemView = document.getElementById('addItemView');
const addItemForm = document.getElementById('addItemForm');
const addItemError = document.getElementById('addItemError');
const submitBtn = document.getElementById('submitItemBtn');
const categoryInput = document.getElementById('itemCategory');
const itemNameInput = document.getElementById('itemName');
const itemExpiryDateInput = document.getElementById('itemExpiry');
const daToEn = new Map();
const enToDa = new Map();


let danishNames = [];
let activeIndex = -1;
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

async function loadIngredientNames() {
    try {
        const response = await fetch('/api/meals/translation');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const dictionary = await response.json();

        Object.entries(dictionary).forEach(([da, en]) => {
            if (typeof en !== 'string') {
                console.warn('Not a string:', da, en);
                return;
            }
            daToEn.set(da.toLowerCase(), en);
            if (!enToDa.has(en.toLowerCase())) enToDa.set(en.toLowerCase(), da);
        });
        danishNames = Object.keys(dictionary).sort((a, b) => a.localeCompare(b, 'da'));
    } catch (error) {
        console.error('Cannot fetch ingredient names', error);
    }
}

function displayName(englishName) {
    const da = enToDa.get(String(englishName).toLowerCase()) || englishName;
    return da.charAt(0).toUpperCase() + da.slice(1);
}

function findIngredient(typed) {
    return daToEn.get(typed.trim().toLowerCase()) || null;
}

itemNameInput.addEventListener('keydown', (event) => {
    const count = suggestionList.children.length;
    if (suggestionList.hidden || count === 0) return;

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        activeIndex = (activeIndex + 1) % count;
        highlight(activeIndex);
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        activeIndex = (activeIndex - 1 + count) % count;
        highlight(activeIndex);
    } else if (event.key === 'Enter' && activeIndex >= 0) {
        event.preventDefault();
        chooseSuggestion(suggestionList.children[activeIndex].textContent.toLowerCase());
    } else if (event.key === 'Escape') {
        hideSuggestions();
    }
});

showAddItemBtn.addEventListener('click', openAddView);
cancelAddItemBtn.addEventListener('click', closeAddView);

addItemForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const ingredient = findIngredient(itemNameInput.value);
    if (!ingredient) {
        addItemError.textContent = 'Ingrediensen kendes ikke af programmet';
        itemNameInput.focus();
        return;
    }
    const expirationDate = itemExpiryDateInput.value;

    if (!expirationDate) {
        addItemError.textContent = 'Vælg en udløbsdato.';
        return;
    }
    if (expirationDate < todayString()) {
        addItemError.textContent = 'Udløbsdatoen er overskredet.';
        return;
    }

    const newItem = {
        name: ingredient,
        amount: document.getElementById('itemAmount').value.trim(),
        category: categoryInput.value,
        expirationDate: itemExpiryDateInput.min = todayString()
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
        await fetchItems();
    } catch (error) {
        console.error('Cannot add item', error);
        addItemError.textContent = 'Kunne ikke gemme varen. Prøv igen.';
    }
});
function todayString() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
}
function showSuggestions(query) {
    const q = query.trim().toLowerCase();
    suggestionList.innerHTML = '';
    activeIndex = -1;

    if (!q) return hideSuggestions();

    const matches = danishNames
        .filter(name => name.includes(q))
        .sort((a, b) => b.startsWith(q) - a.startsWith(q))
        .slice(0, 8);

    if (matches.length === 0) return hideSuggestions();

    matches.forEach(name => {
        const li = document.createElement('li');
        li.textContent = name;
        // mousedown fires before the input loses focus, so the click isn't lost
        li.addEventListener('mousedown', () => chooseSuggestion(name));
        suggestionList.appendChild(li);
    });
    suggestionList.hidden = false;
}
function highlight(index) {
    [...suggestionList.children].forEach((li, i) => li.classList.toggle('active', i === index));
}
function chooseSuggestion(name) {
    itemNameInput.value = name;
    hideSuggestions();
}

function hideSuggestions() {
    suggestionList.hidden = true;
    suggestionList.innerHTML = '';
    activeIndex = -1;
}
itemNameInput.addEventListener('input', () => showSuggestions(itemNameInput.value));
itemNameInput.addEventListener('blur', hideSuggestions);

fetchItems()
loadIngredientNames().then(fetchItems);