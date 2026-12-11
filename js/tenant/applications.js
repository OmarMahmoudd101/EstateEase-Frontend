async function loadApplications() {
    const user = await setupPage('tenant');
    if (!user) return;

    const table = document.getElementById('applicationsTable');
    const { ok, data } = await apiRequest('/applications/mine');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="4" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }

    if (data.applications.length === 0) {
        table.innerHTML = `<tr><td colspan="4">You haven't applied for anything yet. <a href="index.html">Browse properties</a></td></tr>`;
        return;
    }

    // One table row per application
    let rows = '';
    for (const application of data.applications) {
        rows += `
            <tr>
                <td>${esc(application.TITLE)}</td>
                <td>${esc(application.LOCATION)}</td>
                <td>${esc(application.PRICE)} EGP</td>
                <td><span class="badge ${statusBadge(application.STATUS)}">${esc(application.STATUS)}</span></td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

loadApplications();