// Fixed messages for the reason codes the server can send, so only known text is ever shown
const loginReasons = {
    expired: 'Your session has timed out. Please log in again.',
    ended: 'Your session has ended. Please log in again.',
    blocked: 'This login was used from a different browser or device, so it was blocked for your security. Please log in again.'
};

// If the page was opened with ?reason=..., explain why the user has to log in again
const reason = new URLSearchParams(window.location.search).get('reason');
if (loginReasons[reason]) {
    document.getElementById('message').textContent = loginReasons[reason];
}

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