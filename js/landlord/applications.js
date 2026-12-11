async function loadApplications() {
    const table = document.getElementById('applicationsTable');
    const { ok, data } = await apiRequest('/applications/received');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="6" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }

    if (data.applications.length === 0) {
        table.innerHTML = '<tr><td colspan="6">No one has applied to your properties yet.</td></tr>';
        return;
    }

    let rows = '';
    for (const application of data.applications) {
        // Only pending applications can still be decided, so only they get buttons
        let buttons = '';
        if (application.STATUS === 'Pending') {
            buttons = `
                <button class="btn btn-sm btn-outline-success" onclick="decide(${application.ID}, 'Approved')">Approve</button>
                <button class="btn btn-sm btn-outline-danger" onclick="decide(${application.ID}, 'Rejected')">Reject</button>
            `;
        }

        rows += `
            <tr>
                <td>${esc(application.TITLE)}</td>
                <td>${esc(application.TENANT_NAME)}<br><span class="text-muted small">${esc(application.TENANT_EMAIL)}</span></td>
                <td>${esc(application.MESSAGE) || '-'}</td>
                <td>${esc(application.CREATED_AT.slice(0, 10))}</td>
                <td><span class="badge ${statusBadge(application.STATUS)}">${esc(application.STATUS)}</span></td>
                <td class="text-end">${buttons}</td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

async function decide(id, status) {
    // Approving rents out the property and rejects everyone else who applied, so ask first
    if (status === 'Approved' && !confirm('Approve this tenant? The property will be marked as rented and other pending applications will be rejected.')) {
        return;
    }

    const { ok, data } = await apiRequest(`/applications/${id}`, 'PUT', { status });
    const message = document.getElementById('message');
    message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = data.message;
    if (ok) loadApplications();
}

async function start() {
    const user = await setupPage('landlord');
    if (!user) return;
    loadApplications();
}

start();