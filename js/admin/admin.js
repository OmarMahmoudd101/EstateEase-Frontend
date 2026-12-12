// Every listing from the last load, so the popup can show the title of the one being removed
let allListings = [];
let removingId = null;

async function loadUsers() {
    const table = document.getElementById('usersTable');
    const { ok, data } = await apiRequest('/admin/users');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="4" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }

    let rows = '';
    for (const user of data.users) {
        rows += `
            <tr>
                <td>${esc(user.FULL_NAME)}</td>
                <td>${esc(user.EMAIL)}</td>
                <td>${esc(user.ROLE)}</td>
                <td>${esc(user.CREATED_AT.slice(0, 10))}</td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

async function loadListings() {
    const table = document.getElementById('listingsTable');
    const { ok, data } = await apiRequest('/admin/properties');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="6" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }

    allListings = data.properties;
    if (allListings.length === 0) {
        table.innerHTML = '<tr><td colspan="6">There are no listings.</td></tr>';
        return;
    }

    let rows = '';
    for (const property of allListings) {
        rows += `
            <tr>
                <td>${esc(property.TITLE)}</td>
                <td>${esc(property.LANDLORD_NAME)}</td>
                <td>${esc(property.LOCATION)}</td>
                <td>${esc(property.PRICE)} EGP</td>
                <td><span class="badge ${statusBadge(property.STATUS)}">${esc(property.STATUS)}</span></td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-danger" onclick="removeListing(${property.ID})">Remove</button>
                </td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

// Opens the popup for one listing with an empty reason box
function removeListing(id) {
    const property = allListings.find((item) => item.ID === id);
    removingId = id;

    document.getElementById('removeTitle').textContent = property.TITLE;
    document.getElementById('removeReason').value = '';
    document.getElementById('removeError').textContent = '';

    bootstrap.Modal.getOrCreateInstance(document.getElementById('removeModal')).show();
}

// Sends the removal with the reason, errors stay inside the popup
document.getElementById('confirmRemove').addEventListener('click', async () => {
    const reason = document.getElementById('removeReason').value.trim();
    const { ok, data } = await apiRequest(`/admin/properties/${removingId}`, 'DELETE', { reason });

    if (!ok) {
        document.getElementById('removeError').textContent = data.message;
        return;
    }

    bootstrap.Modal.getOrCreateInstance(document.getElementById('removeModal')).hide();
    const message = document.getElementById('message');
    message.className = 'small mb-3 text-success';
    message.textContent = data.message;
    loadListings();
});

async function start() {
    const user = await setupPage('admin');
    if (!user) return;
    loadUsers();
    loadListings();
}

start();