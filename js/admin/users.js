// Every user from the last load, filtered in the page as the admin types
let allUsers = [];

async function loadUsers() {
    const table = document.getElementById('usersTable');
    const { ok, data } = await apiRequest('/admin/users');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="4" class="text-danger">${esc(data.message)}</td></tr>`;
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
        table.innerHTML = '<tr><td colspan="4">No users match your search.</td></tr>';
        return;
    }

    let rows = '';
    for (const user of matches) {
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

document.getElementById('userSearch').addEventListener('input', showUsers);
document.getElementById('roleFilter').addEventListener('change', showUsers);