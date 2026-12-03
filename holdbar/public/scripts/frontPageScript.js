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

        row.appendChild(nameCell);
        userFridgeTable.appendChild(row);
    })
}
fetchItems();