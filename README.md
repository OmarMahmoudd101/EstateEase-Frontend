# EstateEase frontend

EstateEase is a rental management web app for small landlords and their tenants. This repository is the frontend: plain HTML, CSS and JavaScript pages styled with Bootstrap, which talk to the EstateEase backend API using fetch and JSON.

The backend is in a separate repository: https://github.com/OmarMahmoudd101/EstateEase

## Pages

- `index.html`: public listings with search, search history, last viewed property and the release countdown
- `property.html`: one property's details, with an Apply form for logged-in tenants
- `login.html` and `signup.html`: log in and create a landlord or tenant account
- `account.html`: change your name or password (all roles)
- Tenant: `tenant.html` (my applications), `tenant-rent.html` (rent history), `tenant-maintenance.html` (report and follow repairs)
- Landlord: `landlord.html` (add, edit, delete properties and end tenancies), `landlord-applications.html` (approve or reject), `landlord-rent.html` (add rent and mark it paid), `landlord-maintenance.html` (update request status)
- Admin: `admin.html` (search, filter and delete users, remove listings), `admin-logs.html` (admin actions and security events)

Every logged-in page shows a Notifications button that checks for new notifications every 15 seconds.

## How the code is organised

- `js/config.js`: the backend address, `apiRequest` (fetch with the login cookie), `esc` (escapes text to stop XSS) and shared helpers
- `js/pageSetup.js`: draws the menu for each role and sends users away from pages they shouldn't see
- `js/notifications.js`: checks for notifications and shows the popups
- `js/tenant/`, `js/landlord/`, `js/admin/`: the scripts for each role's pages
- `css/style.css`: a few custom styles on top of Bootstrap
- `images/`: the logo and the banner

## Third-party plugins

- Bootstrap 5.3.3, loaded from the jsDelivr CDN (CSS on every page, and its JavaScript bundle on pages that use popups)

## How to run it

The backend must be running first (see the backend README). The frontend uses the same self-signed certificate as the backend, so both run over HTTPS.

1. Clone this repository and open the folder in VS Code:

   ```bash
   git clone https://github.com/OmarMahmoudd101/EstateEase-Frontend.git
   ```

2. Install the Live Server extension in VS Code.

3. Turn on HTTPS for Live Server. Press Ctrl + Shift + P, choose "Preferences: Open Workspace Settings (JSON)" and paste this, changing the two paths to where your backend's `certs` folder is:

   ```json
   {
       "liveServer.settings.https": {
           "enable": true,
           "cert": "C:\\path\\to\\EstateEase\\backend\\certs\\cert.pem",
           "key": "C:\\path\\to\\EstateEase\\backend\\certs\\key.pem",
           "passphrase": ""
       }
   }
   ```

   This creates a `.vscode` folder, which is in `.gitignore` because the paths are different on every computer.

4. Click Go Live at the bottom of VS Code, then open https://127.0.0.1:5500/index.html. Click Advanced and continue past the certificate warning. Do the same once for https://127.0.0.1:5000/countdown if you haven't already.

The frontend has to be opened at `https://127.0.0.1:5500` exactly, because that's the only address the backend's CORS setting allows.

## Images

The logo and the banner were generated with ChatGPT. The property photos used in the demo are links to free images from Unsplash.