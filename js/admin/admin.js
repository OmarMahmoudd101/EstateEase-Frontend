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
    if (data.properties.length === 0) {
        table.innerHTML = '<tr><td colspan="6">There are no listings.</td></tr>';
        return;
    }

    let rows = '';
    for (const property of data.properties) {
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

async function removeListing(id) {
    // The backend refuses a removal without a reason, so ask for one first
    const reason = prompt('Why are you removing this listing? Its applications, rent records and maintenance requests will be deleted too.');
    if (reason === null) return; // the admin clicked Cancel

    const { ok, data } = await apiRequest(`/admin/properties/${id}`, 'DELETE', { reason });
    const message = document.getElementById('message');
    message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = data.message;
    if (ok) loadListings();
}

async function start() {
    const user = await setupPage('admin');
    if (!user) return;
    loadUsers();
    loadListings();
}

start();