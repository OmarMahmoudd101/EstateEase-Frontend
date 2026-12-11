async function loadRent() {
    const user = await setupPage('tenant');
    if (!user) return;

    const table = document.getElementById('rentTable');
    const { ok, data } = await apiRequest('/rent/mine');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="5" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }

    if (data.records.length === 0) {
        table.innerHTML = '<tr><td colspan="5">No rent records yet.</td></tr>';
        return;
    }

    // One row per month, using CURRENT_STATUS so overdue rent shows as Overdue
    let rows = '';
    for (const record of data.records) {
        rows += `
            <tr>
                <td>${esc(record.TITLE)}</td>
                <td>${esc(record.AMOUNT)} EGP</td>
                <td>${esc(record.DUE_DATE)}</td>
                <td>${esc(record.PAID_DATE || '-')}</td>
                <td><span class="badge ${statusBadge(record.CURRENT_STATUS)}">${esc(record.CURRENT_STATUS)}</span></td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

loadRent();