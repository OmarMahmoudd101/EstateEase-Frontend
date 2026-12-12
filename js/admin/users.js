// Every user from the last load, filtered in the page as the admin types
let allUsers = [];
let deletingUserId = null;

async function loadUsers() {
    const table = document.getElementById('usersTable');
    const { ok, data } = await apiRequest('/admin/users');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="5" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }

    allUsers = data.users;
    showUsers();
}

// Shows only the users matching the search box and the role dropdown
function showUsers() {
    const table = document.getElementById('usersTable');
    const search = document.getElementById('userSearch').value.trim().toLowerCase();
    const role = document.getElementById('roleFilter').value;

    const matches = allUsers.filter((user) => {
        const nameOrEmail = `${user.FULL_NAME} ${user.EMAIL}`.toLowerCase();
        return nameOrEmail.includes(search) && (role === '' || user.ROLE === role);
    });

    if (matches.length === 0) {
        table.innerHTML = '<tr><td colspan="5">No users match your search.</td></tr>';
        return;
    }

    let rows = '';
    for (const user of matches) {
        // Admin accounts can't be deleted, so they get no button
        const button = user.ROLE === 'admin'
            ? ''
            : `<button class="btn btn-sm btn-outline-danger" onclick="deleteUser(${user.ID})">Delete</button>`;

        rows += `
            <tr>
                <td>${esc(user.FULL_NAME)}</td>
                <td>${esc(user.EMAIL)}</td>
                <td>${esc(user.ROLE)}</td>
                <td>${esc(user.CREATED_AT.slice(0, 10))}</td>
                <td class="text-end">${button}</td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

// Opens the popup for one user with an empty reason box
function deleteUser(id) {
    const user = allUsers.find((item) => item.ID === id);
    deletingUserId = id;

    document.getElementById('deleteUserName').textContent = `${user.FULL_NAME} (${user.EMAIL})`;
    document.getElementById('deleteUserReason').value = '';
    document.getElementById('deleteUserError').textContent = '';

    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteUserModal')).show();
}

// Sends the deletion with the reason, then reloads users and listings since a landlord's properties go too
document.getElementById('confirmDeleteUser').addEventListener('click', async () => {
    const reason = document.getElementById('deleteUserReason').value.trim();
    const { ok, data } = await apiRequest(`/admin/users/${deletingUserId}`, 'DELETE', { reason });

    if (!ok) {
        document.getElementById('deleteUserError').textContent = data.message;
        return;
    }

    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteUserModal')).hide();
    const message = document.getElementById('userMessage');
    message.className = 'small mb-3 text-success';
    message.textContent = data.message;
    loadUsers();
    loadListings();
});

document.getElementById('userSearch').addEventListener('input', showUsers);
document.getElementById('roleFilter').addEventListener('change', showUsers);