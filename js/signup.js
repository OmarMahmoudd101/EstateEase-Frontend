document.getElementById('signupForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    const message = document.getElementById('message');

    // Quick checks in the browser so the user gets instant feedback.
    // The backend checks everything again, because the browser can't be trusted.
    if (!fullName || !email || !password) {
        message.textContent = 'Please fill in every field';
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = 'Please enter a valid email address';
        return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(password)) {
        message.textContent = 'Password must be at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol';
        return;
    }

    try {
        const { ok, data } = await apiRequest('/auth/register', 'POST', { fullName, email, password, role });
        if (!ok) {
            message.textContent = data.message || 'Sign up failed';
            return;
        }

        // Signing up also logs the user in, so go straight to their dashboard
        window.location.href = dashboardFor(data.user.role);
    } catch (error) {
        message.textContent = 'Could not reach the server. Is the backend running?';
    }
});