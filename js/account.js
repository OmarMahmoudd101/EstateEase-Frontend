function showMessage(id, ok, text) {
    const message = document.getElementById(id);
    message.className = ok ? 'small mb-3 text-success' : 'small mb-3 text-danger';
    message.textContent = text;
}

document.getElementById('nameForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const { ok, data } = await apiRequest('/auth/account', 'PUT', { fullName });
    showMessage('nameMessage', ok, data.message);

    // Draw the menu again so the new name shows on the button at the top
    if (ok) setupPage();
});

document.getElementById('passwordForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Catches typos before anything is sent. Only the page needs this, the server never sees the repeat
    if (newPassword !== confirmPassword) {
        showMessage('passwordMessage', false, 'The new passwords do not match');
        return;
    }

    const { ok, data } = await apiRequest('/auth/password', 'PUT', { currentPassword, newPassword });
    showMessage('passwordMessage', ok, data.message);
    if (ok) document.getElementById('passwordForm').reset();
});

async function start() {
    // No role given, because landlords, tenants and admins all have an account page
    const user = await setupPage();
    if (!user) return;

    document.getElementById('email').textContent = user.email;
    document.getElementById('role').textContent = user.role;
    document.getElementById('fullName').value = user.fullName;
}

start();