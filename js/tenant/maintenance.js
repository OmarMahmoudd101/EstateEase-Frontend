// Fills the property dropdown with the properties this tenant is renting
async function loadRentedProperties() {
    const select = document.getElementById('propertyId');
    const { ok, data } = await apiRequest('/applications/mine');

    if (!ok) return;

    let options = '';
    for (const application of data.applications) {
        if (application.STATUS === 'Approved') {
            options += `<option value="${application.PROPERTY_ID}">${esc(application.TITLE)}</option>`;
        }
    }
    select.innerHTML = options || '<option value="">You are not renting a property yet</option>';
}

// Shows this tenant's maintenance requests
async function loadRequests() {
    const table = document.getElementById('requestsTable');
    const { ok, data } = await apiRequest('/maintenance/mine');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="4" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }
    if (data.requests.length === 0) {
        table.innerHTML = '<tr><td colspan="4">No requests yet.</td></tr>';
        return;
    }

    let rows = '';
    for (const request of data.requests) {
        rows += `
            <tr>
                <td>${esc(request.PROPERTY_TITLE)}</td>
                <td>${esc(request.TITLE)}</td>
                <td>${esc(request.DESCRIPTION)}</td>
                <td><span class="badge ${statusBadge(request.STATUS)}">${esc(request.STATUS)}</span></td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

// Sends a new request, then refreshes the table
document.getElementById('requestForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const message = document.getElementById('message');
    const body = {
        propertyId: document.getElementById('propertyId').value,
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim()
    };

    const { ok, data } = await apiRequest('/maintenance', 'POST', body);
    message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = data.message;

    if (ok) {
        document.getElementById('requestForm').reset();
        loadRequests();
    }
});

async function start() {
    const user = await setupPage('tenant');
    if (!user) return;
    loadRentedProperties();
    loadRequests();
}

start();