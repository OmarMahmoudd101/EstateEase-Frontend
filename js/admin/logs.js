async function loadAdminLogs() {
    const table = document.getElementById('adminLogsTable');
    const { ok, data } = await apiRequest('/admin/logs');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="5" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }
    if (data.logs.length === 0) {
        table.innerHTML = '<tr><td colspan="5">No admin actions yet.</td></tr>';
        return;
    }

    let rows = '';
    for (const log of data.logs) {
        rows += `
            <tr>
                <td>${esc(log.CREATED_AT)}</td>
                <td>${esc(log.ADMIN_NAME)}</td>
                <td>${esc(log.ACTION)}</td>
                <td>${esc(log.PROPERTY_TITLE)}</td>
                <td>${esc(log.REASON)}</td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

// Failed logins and rejected tokens are the events worth noticing, so they get a red badge
function eventBadge(event) {
    if (event.includes('FAILED') || event.includes('REJECTED')) return 'bg-danger';
    return 'bg-secondary';
}

async function loadSecurityLogs() {
    const table = document.getElementById('securityLogsTable');
    const { ok, data } = await apiRequest('/admin/security-logs');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="4" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }
    if (data.logs.length === 0) {
        table.innerHTML = '<tr><td colspan="4">No security events yet.</td></tr>';
        return;
    }

    let rows = '';
    for (const log of data.logs) {
        rows += `
            <tr>
                <td>${esc(log.CREATED_AT)}</td>
                <td><span class="badge ${eventBadge(log.EVENT)}">${esc(log.EVENT)}</span></td>
                <td>${esc(log.EMAIL || '-')}</td>
                <td>${esc(log.IP_ADDRESS || '-')}</td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

async function start() {
    const user = await setupPage('admin');
    if (!user) return;
    loadAdminLogs();
    loadSecurityLogs();
}

start();