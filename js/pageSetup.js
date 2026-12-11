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

// Draws the top menu. A logged-in user gets their role's links, their name and Log out.
// A visitor (user is null) gets Browse, Log in and Sign up
function drawNavbar(user) {
    let linksHtml = '';
    let rightSide = '';

    if (user) {
        for (const [page, label] of menuLinks[user.role]) {
            linksHtml += `<li class="nav-item"><a class="nav-link" href="${page}">${label}</a></li>`;
        }
        rightSide = `
            <a class="btn btn-sm btn-outline-light me-2" href="account.html">${esc(user.fullName)}</a>
            <button id="logoutButton" class="btn btn-sm btn-light">Log out</button>
        `;
    } else {
        linksHtml = '<li class="nav-item"><a class="nav-link" href="index.html">Browse properties</a></li>';
        rightSide = `
            <a class="btn btn-sm btn-outline-light me-2" href="login.html">Log in</a>
            <a class="btn btn-sm btn-light" href="signup.html">Sign up</a>
        `;
    }

    document.getElementById('navbar').innerHTML = `
        <nav class="navbar navbar-expand navbar-dark bg-primary mb-4">
            <div class="container">
                <a class="navbar-brand" href="index.html">EstateEase</a>
                <ul class="navbar-nav me-auto">${linksHtml}</ul>
                ${rightSide}
            </div>
        </nav>
    `;

    if (user) {
        document.getElementById('logoutButton').addEventListener('click', async () => {
            await apiRequest('/auth/logout', 'POST');
            window.location.href = 'login.html';
        });
    }
}

// For logged-in pages: sends visitors to the login page and users with the wrong role to their own dashboard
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

    drawNavbar(user);
    return user;
}

// For pages anyone can see: works for visitors and logged-in users, nobody gets sent away
async function setupPublicPage() {
    const { ok, data } = await apiRequest('/auth/me');
    const user = ok ? data.user : null;
    drawNavbar(user);
    return user;
}