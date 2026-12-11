// The landlord's properties, kept so the Edit button can find one by its ID
let myProperties = [];

async function loadProperties() {
    const table = document.getElementById('propertiesTable');
    const { ok, data } = await apiRequest('/properties/mine');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="6" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }

    myProperties = data.properties;
    if (myProperties.length === 0) {
        table.innerHTML = '<tr><td colspan="6">You have no properties yet. Add one above.</td></tr>';
        return;
    }

    let rows = '';
    for (const property of myProperties) {
        rows += `
            <tr>
                <td>${esc(property.TITLE)}</td>
                <td>${esc(property.LOCATION)}</td>
                <td>${esc(property.PROPERTY_TYPE)}</td>
                <td>${esc(property.PRICE)} EGP</td>
                <td><span class="badge ${statusBadge(property.STATUS)}">${esc(property.STATUS)}</span></td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary" onclick="editProperty(${property.ID})">Edit</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteProperty(${property.ID})">Delete</button>
                </td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

// Finds the property in the list and fills the form with it
function editProperty(id) {
    const property = myProperties.find((item) => item.ID === id);
    startEditing(property);
}

async function deleteProperty(id) {
    const { ok, data } = await apiRequest(`/properties/${id}`, 'DELETE');
    const message = document.getElementById('message');
    message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = data.message;
    if (ok) loadProperties();
}

async function start() {
    const user = await setupPage('landlord');
    if (!user) return;
    loadProperties();
}

start();