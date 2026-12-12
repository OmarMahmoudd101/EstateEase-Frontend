// The backend's address. Same hostname as this page, so the login cookie is sent with every request
const API = 'https://127.0.0.1:5000';

// Makes text safe to put into the page, so nobody can sneak in HTML or scripts (stops XSS).
// Quotes are escaped too, so it's also safe inside attributes like src="..."
function esc(value) {
    const div = document.createElement('div');
    div.textContent = value ?? '';
    return div.innerHTML.replace(/"/g, '&quot;');
}

// Sends a request to the backend with the login cookie, and returns the status and JSON reply
async function apiRequest(path, method = 'GET', body = null) {
    const options = {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
    };
    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(API + path, options);
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
}

// Which page each role goes to after logging in
function dashboardFor(role) {
    if (role === 'landlord') return 'landlord.html';
    if (role === 'admin') return 'admin.html';
    return 'tenant.html';
}

// Bootstrap badge colour for each status, so statuses look the same on every page
function statusBadge(status) {
    if (['Approved', 'Paid', 'Resolved', 'Available'].includes(status)) return 'bg-success';
    if (['Rejected', 'Overdue'].includes(status)) return 'bg-danger';
    if (['In Progress', 'Rented'].includes(status)) return 'bg-info text-dark';
    if (status === 'Ended') return 'bg-secondary';
    return 'bg-warning text-dark';
}