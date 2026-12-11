// The ID of the property being edited, or null when adding a new one
let editingId = null;

// Reads every box in the form into one object
function readForm() {
    return {
        title: document.getElementById('title').value.trim(),
        location: document.getElementById('location').value.trim(),
        type: document.getElementById('type').value,
        price: document.getElementById('price').value,
        imageUrl: document.getElementById('imageUrl').value.trim(),
        description: document.getElementById('description').value.trim()
    };
}

// Fills the form with a property's details and switches it to edit mode
function startEditing(property) {
    editingId = property.ID;
    document.getElementById('title').value = property.TITLE;
    document.getElementById('location').value = property.LOCATION;
    document.getElementById('type').value = property.PROPERTY_TYPE;
    document.getElementById('price').value = property.PRICE;
    document.getElementById('imageUrl').value = property.IMAGE_URL || '';
    document.getElementById('description').value = property.DESCRIPTION || '';

    document.getElementById('formTitle').textContent = 'Edit property';
    document.getElementById('saveButton').textContent = 'Save changes';
    document.getElementById('cancelButton').classList.remove('d-none');
    window.scrollTo(0, 0);
}

// Empties the form and switches it back to add mode
function stopEditing() {
    editingId = null;
    document.getElementById('propertyForm').reset();
    document.getElementById('formTitle').textContent = 'Add a property';
    document.getElementById('saveButton').textContent = 'Add property';
    document.getElementById('cancelButton').classList.add('d-none');
}

document.getElementById('cancelButton').addEventListener('click', stopEditing);

// Adds a new property, or saves changes to the one being edited
document.getElementById('propertyForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const message = document.getElementById('message');
    const body = readForm();

    const result = editingId
        ? await apiRequest(`/properties/${editingId}`, 'PUT', body)
        : await apiRequest('/properties', 'POST', body);

    message.className = result.ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = result.data.message;

    if (result.ok) {
        stopEditing();
        loadProperties();
    }
});