const seenNotificationIds = new Set();
let firstCheck = true;
let notificationTimer = null;

// Checks for notifications every 15 seconds, only one timer per page
function startNotifications() {
    if (notificationTimer) return;
    checkNotifications();
    notificationTimer = setInterval(checkNotifications, 15000);
}

// Updates the red count and pops up new notifications, but not on the first check after the page opens.
// If the session is over, it sends the user to the login page with the reason
async function checkNotifications() {
    const { ok, status, data } = await apiRequest('/notifications');
    if (status === 401) {
        goToLogin(data.reason);
        return;
    }
    if (!ok) return;

    const count = data.notifications.length;
    const bellCount = document.getElementById('bellCount');
    bellCount.textContent = count;
    bellCount.classList.toggle('d-none', count === 0);

    for (const notification of data.notifications) {
        if (!seenNotificationIds.has(notification.ID)) {
            seenNotificationIds.add(notification.ID);
            if (!firstCheck) showPopup(notification.MESSAGE);
        }
    }
    firstCheck = false;
}

// Small box in the bottom-right corner that disappears after 6 seconds
function showPopup(text) {
    const popup = document.createElement('div');
    popup.className = 'alert alert-primary shadow position-fixed bottom-0 end-0 m-3';
    popup.textContent = text;
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 6000);
}

// Opens or closes the unread list under the menu and marks them as read
async function openNotifications() {
    const panel = document.getElementById('notificationPanel');
    if (!panel.classList.contains('d-none')) {
        panel.classList.add('d-none');
        return;
    }

    const { ok, data } = await apiRequest('/notifications');
    if (!ok) return;

    let items = '';
    for (const notification of data.notifications) {
        items += `<li class="list-group-item">${esc(notification.MESSAGE)}<br><span class="small text-muted">${esc(notification.CREATED_AT)}</span></li>`;
    }
    panel.innerHTML = items
        ? `<ul class="list-group list-group-flush">${items}</ul>`
        : '<div class="card-body">No new notifications.</div>';
    panel.classList.remove('d-none');

    await apiRequest('/notifications/read', 'PUT');
    checkNotifications();
}