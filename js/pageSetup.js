// Menu links for each role: [page, label]
const menuLinks = {
    tenant: [
        ['tenant.html', 'My applications'],
        ['tenant-rent.html', 'My rent'],
        ['tenant-maintenance.html', 'Maintenance'],
        ['index.html', 'Browse properties']
    ],
    landlord: [
        ['landlord.html', 'My properties'],
        ['landlord-applications.html', 'Applications'],
        ['landlord-rent.html', 'Rent'],
        ['landlord-maintenance.html', 'Maintenance']
    ],
    admin: [
        ['admin.html', 'Users and listings'],
        ['admin-logs.html', 'Logs']
    ]
};

// Sets up a logged-in page: checks who is logged in, sends them away if they
// shouldn't be here, draws the menu for their role and hooks up Log out
async function setupPage(requiredRole) {
    const { ok, data } = await apiRequest('/auth/me');
    if (!ok) {
        window.location.href = 'login.html';
        return null;
    }

    const user = data.user;
    if (requiredRole && user.role !== requiredRole) {
        window.location.href = dashboardFor(user.role);
        return null;
    }

    let linksHtml = '';
    for (const [page, label] of menuLinks[user.role]) {
        linksHtml += `<li class="nav-item"><a class="nav-link" href="${page}">${label}</a></li>`;
    }

    document.getElementById('navbar').innerHTML = `
        <nav class="navbar navbar-expand navbar-dark bg-primary mb-4">
            <div class="container">
                <span class="navbar-brand">EstateEase</span>
                <ul class="navbar-nav me-auto">${linksHtml}</ul>
                <a class="btn btn-sm btn-outline-light me-2" href="account.html">${esc(user.fullName)}</a>
                <button id="logoutButton" class="btn btn-sm btn-light">Log out</button>
            </div>
        </nav>
    `;

    document.getElementById('logoutButton').addEventListener('click', async () => {
        await apiRequest('/auth/logout', 'POST');
        window.location.href = 'login.html';
    });

    return user;
}