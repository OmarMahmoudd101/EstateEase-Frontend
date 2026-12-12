// Shows the time left until the release, worked out by the server, and asks again every second
async function updateCountdown() {
    const { ok, data } = await apiRequest('/countdown');
    if (!ok) return;

    const box = document.getElementById('countdown');
    if (data.released) {
        box.textContent = 'Avengers: Doomsday is now showing in Egypt';
        return;
    }
    box.textContent = `Avengers: Doomsday in Egypt: ${data.days}d ${data.hours}h ${data.minutes}m ${data.seconds}s`;
}

updateCountdown();
setInterval(updateCountdown, 1000);