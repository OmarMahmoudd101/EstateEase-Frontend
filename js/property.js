// The property ID comes from the address, for example property.html?id=5
const propertyId = new URLSearchParams(window.location.search).get('id');

function showDetails(property) {
    const photo = property.IMAGE_URL
        ? `<img src="${esc(property.IMAGE_URL)}" class="property-photo w-100 rounded mb-3" alt="${esc(property.TITLE)}">`
        : '';

    document.getElementById('propertyDetails').innerHTML = `
        ${photo}
        <h1 class="h4">${esc(property.TITLE)}</h1>
        <h2 class="h5 text-primary">${esc(property.PRICE)} EGP / month</h2>
        <p class="text-muted mb-2">${esc(property.LOCATION)} · ${esc(property.PROPERTY_TYPE)}</p>
        <p class="mb-2">Status: <span class="badge ${statusBadge(property.STATUS)}">${esc(property.STATUS)}</span></p>
        <p class="mb-2">Listed by ${esc(property.LANDLORD_NAME)}</p>
        <p>${esc(property.DESCRIPTION) || 'No description yet.'}</p>
    `;
    document.title = `${property.TITLE} | EstateEase`;
}

// What goes under the details depends on who is looking
function showApplyBox(user, property) {
    const box = document.getElementById('applyBox');

    if (property.STATUS !== 'Available') {
        box.innerHTML = '<p class="text-muted">This property has already been rented.</p>';
        return;
    }
    if (!user) {
        box.innerHTML = '<p><a href="login.html">Log in</a> as a tenant to apply for this property.</p>';
        return;
    }
    if (user.role !== 'tenant') {
        box.innerHTML = '';
        return;
    }

    box.innerHTML = `
        <div class="card">
            <div class="card-body">
                <h2 class="h6 mb-3">Apply for this property</h2>
                <form id="applyForm">
                    <textarea id="applyMessage" class="form-control mb-3" rows="3"
                        placeholder="Introduce yourself to the landlord, for example when you want to move in"></textarea>
                    <div id="message" class="small mb-3"></div>
                    <button type="submit" class="btn btn-primary">Send application</button>
                </form>
            </div>
        </div>
    `;

    document.getElementById('applyForm').addEventListener('submit', async (event) => {
        event.preventDefault();

        const body = {
            propertyId,
            message: document.getElementById('applyMessage').value.trim()
        };
        const { ok, data } = await apiRequest('/applications', 'POST', body);

        const message = document.getElementById('message');
        message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
        message.innerHTML = ok
            ? `${esc(data.message)}. You can follow it in <a href="tenant.html">My applications</a>.`
            : esc(data.message);
        if (ok) document.getElementById('applyForm').reset();
    });
}

async function start() {
    const user = await setupPublicPage();

    const { ok, data } = await apiRequest(`/properties/${encodeURIComponent(propertyId)}`);
    if (!ok) {
        document.getElementById('propertyDetails').innerHTML = `<p class="text-danger">${esc(data.message)}</p>`;
        return;
    }

    showDetails(data.property);
    showApplyBox(user, data.property);
}

start();