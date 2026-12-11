// The landlord's rented properties, kept so we can fill in the amount when one is picked
let rentedProperties = [];

// Fills the dropdown with properties that have a tenant, since only those can have rent
async function loadRentedProperties() {
    const select = document.getElementById('propertyId');
    const { ok, data } = await apiRequest('/properties/mine');
    if (!ok) return;

    rentedProperties = data.properties.filter((property) => property.STATUS === 'Rented');

    let options = '';
    for (const property of rentedProperties) {
        options += `<option value="${property.ID}">${esc(property.TITLE)}</option>`;
    }
    select.innerHTML = options || '<option value="">None of your properties are rented yet</option>';
    fillAmount();
}

// Puts the property's monthly price in the amount box, the landlord can still change it
function fillAmount() {
    const id = Number(document.getElementById('propertyId').value);
    const property = rentedProperties.find((item) => item.ID === id);
    document.getElementById('amount').value = property ? property.PRICE : '';
}

async function loadRent() {
    const table = document.getElementById('rentTable');
    const { ok, data } = await apiRequest('/rent');

    if (!ok) {
        table.innerHTML = `<tr><td colspan="7" class="text-danger">${esc(data.message)}</td></tr>`;
        return;
    }
    if (data.records.length === 0) {
        table.innerHTML = '<tr><td colspan="7">No rent records yet.</td></tr>';
        return;
    }

    let rows = '';
    for (const record of data.records) {
        // STATUS is what's saved (Pending or Paid), CURRENT_STATUS also shows Overdue.
        // Overdue rent is still Pending in the database, so it can still be marked as paid
        let button = '';
        if (record.STATUS === 'Pending') {
            button = `<button class="btn btn-sm btn-outline-success" onclick="markPaid(${record.ID})">Mark as paid</button>`;
        }

        rows += `
            <tr>
                <td>${esc(record.TITLE)}</td>
                <td>${esc(record.TENANT_NAME)}</td>
                <td>${esc(record.AMOUNT)} EGP</td>
                <td>${esc(record.DUE_DATE)}</td>
                <td>${esc(record.PAID_DATE || '-')}</td>
                <td><span class="badge ${statusBadge(record.CURRENT_STATUS)}">${esc(record.CURRENT_STATUS)}</span></td>
                <td class="text-end">${button}</td>
            </tr>
        `;
    }
    table.innerHTML = rows;
}

async function markPaid(id) {
    const { ok, data } = await apiRequest(`/rent/${id}/pay`, 'PUT');
    showMessage(ok, data.message);
    if (ok) loadRent();
}

function showMessage(ok, text) {
    const message = document.getElementById('message');
    message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = text;
}

document.getElementById('propertyId').addEventListener('change', fillAmount);

document.getElementById('rentForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const body = {
        propertyId: document.getElementById('propertyId').value,
        amount: document.getElementById('amount').value,
        dueDate: document.getElementById('dueDate').value
    };

    const { ok, data } = await apiRequest('/rent', 'POST', body);
    showMessage(ok, data.message);
    if (ok) {
        document.getElementById('dueDate').value = '';
        loadRent();
    }
});

async function start() {
    const user = await setupPage('landlord');
    if (!user) return;
    loadRentedProperties();
    loadRent();
}

start();