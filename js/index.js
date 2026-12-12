// One card per property: photo on the left, details on the right
function propertyCard(property) {
    const photo = property.IMAGE_URL
        ? `<img src="${esc(property.IMAGE_URL)}" class="property-image w-100 rounded-start" alt="${esc(property.TITLE)}">`
        : '<div class="property-image bg-secondary rounded-start"></div>';

    return `
        <div class="card mb-3">
            <div class="row g-0">
                <div class="col-md-4">${photo}</div>
                <div class="col-md-8">
                    <div class="card-body">
                        <h2 class="h5 text-primary">${esc(property.PRICE)} EGP / month</h2>
                        <h3 class="h6">${esc(property.TITLE)}</h3>
                        <p class="text-muted mb-2">${esc(property.LOCATION)} · ${esc(property.PROPERTY_TYPE)}</p>
                        <a href="property.html?id=${property.ID}" class="btn btn-sm btn-outline-primary">View details</a>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Fills the dropdown under the search box with the last 3 searches from the cookie
function showSearchHistory(searchHistory) {
    let options = '';
    for (const search of searchHistory) {
        options += `<option value="${esc(search)}"></option>`;
    }
    document.getElementById('searchHistory').innerHTML = options;
}

async function loadProperties(location) {
    const list = document.getElementById('propertyList');
    const { ok, data } = await apiRequest(`/properties?location=${encodeURIComponent(location)}`);

    if (!ok) {
        list.innerHTML = `<p class="text-danger">${esc(data.message)}</p>`;
        return;
    }

    showSearchHistory(data.searchHistory);

    if (data.properties.length === 0) {
        list.innerHTML = '<p>No available properties match your search.</p>';
        return;
    }

    let cards = '';
    for (const property of data.properties) {
        cards += propertyCard(property);
    }
    list.innerHTML = cards;
}

// Shows a link to the last property this browser opened, using the lastViewedProperty cookie
async function loadLastViewed() {
    const { ok, data } = await apiRequest('/properties/last-viewed');
    if (!ok) return;

    document.getElementById('lastViewed').innerHTML = `
        <div class="alert alert-light border mb-0">
            You last looked at
            <a href="property.html?id=${data.property.ID}">${esc(data.property.TITLE)}</a>
        </div>
    `;
}

document.getElementById('searchForm').addEventListener('submit', (event) => {
    event.preventDefault();
    loadProperties(document.getElementById('location').value.trim());
});

async function start() {
    await setupPublicPage();
    loadProperties('');
    loadLastViewed();
}

start();