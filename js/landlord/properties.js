// The landlord's properties, kept so the Edit and Delete buttons can find one by its ID
let myProperties = [];
let deletingId = null;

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

// Opens the popup with the property's title so the landlord can check it's the right one
function deleteProperty(id) {
    const property = myProperties.find((item) => item.ID === id);
    deletingId = id;
    document.getElementById('deleteTitle').textContent = property.TITLE;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteModal')).show();
}

// Deletes the property once the landlord confirms in the popup
document.getElementById('confirmDelete').addEventListener('click', async () => {
    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteModal')).hide();

    const { ok, data } = await apiRequest(`/properties/${deletingId}`, 'DELETE');
    const message = document.getElementById('message');
    message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = data.message;
    if (ok) loadProperties();
});

async function start() {
    const user = await setupPage('landlord');
    if (!user) return;
    loadProperties();
}

start();