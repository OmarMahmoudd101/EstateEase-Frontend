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

// Draws the top menu: role links, notifications and Log out for users, Log in and Sign up for visitors
function drawNavbar(user) {
    let linksHtml = '';
    let rightSide = '';

    if (user) {
        for (const [page, label] of menuLinks[user.role]) {
            linksHtml += `<li class="nav-item"><a class="nav-link" href="${page}">${label}</a></li>`;
        }
        rightSide = `
            <button id="bellButton" class="btn btn-sm btn-outline-light me-2">
                Notifications <span id="bellCount" class="badge bg-danger d-none">0</span>
            </button>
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
                <a class="navbar-brand d-flex align-items-center" href="index.html">
                    <img src="images/logo.png" alt="" width="32" height="32" class="bg-white rounded p-1 me-2">
                    EstateEase
                </a>
                <ul class="navbar-nav me-auto">${linksHtml}</ul>
                ${rightSide}
            </div>
        </nav>
        <div class="container">
            <div id="notificationPanel" class="card mb-4 d-none"></div>
        </div>
    `;

    if (user) {
        document.getElementById('logoutButton').addEventListener('click', async () => {
            await apiRequest('/auth/logout', 'POST');
            window.location.href = 'login.html';
        });
        document.getElementById('bellButton').addEventListener('click', openNotifications);
        startNotifications();
    }
}

// Sends the user to the login page, adding the reason code if the server gave one
function goToLogin(reason) {
    window.location.href = reason ? `login.html?reason=${encodeURIComponent(reason)}` : 'login.html';
}

// For logged-in pages: sends visitors to login and wrong roles to their own dashboard
async function setupPage(requiredRole) {
    const { ok, data } = await apiRequest('/auth/me');
    if (!ok) {
        goToLogin(data.reason);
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

// For pages anyone can see, visitors included
async function setupPublicPage() {
    const { ok, data } = await apiRequest('/auth/me');
    const user = ok ? data.user : null;
    drawNavbar(user);
    return user;
}