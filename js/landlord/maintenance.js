// The same three statuses the backend accepts
const statuses = ['Pending', 'In Progress', 'Resolved'];

async function loadRequests() {
    const table = document.getElementById('requestsTable');
    const { ok, data } = await apiRequest('/maintenance/received');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="6" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }
    if (data.requests.length === 0) {
        table.innerHTML = '<tr><td colspan="6">No maintenance requests yet.</td></tr>';
        return;
    }

    let rows = '';
    for (const request of data.requests) {
        // A dropdown with the current status already selected
        let options = '';
        for (const status of statuses) {
            const selected = status === request.STATUS ? 'selected' : '';
            options += `<option ${selected}>${status}</option>`;
        }

        rows += `
            <tr>
                <td>${esc(request.PROPERTY_TITLE)}</td>
                <td>${esc(request.TENANT_NAME)}</td>
                <td><strong>${esc(request.TITLE)}</strong><br><span class="small">${esc(request.DESCRIPTION)}</span></td>
                <td>${esc(request.CREATED_AT.slice(0, 10))}</td>
                <td><span class="badge ${statusBadge(request.STATUS)}">${esc(request.STATUS)}</span></td>
                <td>
                    <select class="form-select form-select-sm" onchange="changeStatus(${request.ID}, this.value)">
                        ${options}
                    </select>
                </td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

async function changeStatus(id, status) {
    const { ok, data } = await apiRequest(`/maintenance/${id}`, 'PUT', { status });
    const message = document.getElementById('message');
    message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = data.message;
    loadRequests();
}

async function start() {
    const user = await setupPage('landlord');
    if (!user) return;
    loadRequests();
}

start();