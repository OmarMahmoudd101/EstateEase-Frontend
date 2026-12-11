document.getElementById('loginForm').addEventListener('submit', async (event) => {
    // Stop the browser reloading the page, we send the form with fetch instead
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');

    if (!email || !password) {
        message.textContent = 'Please enter your email and password';
        return;
    }

    try {
        const { ok, data } = await apiRequest('/auth/login', 'POST', { email, password });
        if (!ok) {
            message.textContent = data.message || 'Login failed';
            return;
        }

        // Logged in, the cookie is set, so go to the right dashboard
        window.location.href = dashboardFor(data.user.role);
    } catch (error) {
        message.textContent = 'Could not reach the server. Is the backend running?';
    }
});