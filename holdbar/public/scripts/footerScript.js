const links = [
    { href: '/frontPage', text: 'Forside' },
    { href: '/frigde', text: 'Køleskab' },
    { href: '/meals', text: 'Retter' },
    { href: '/favourites', text: 'Favoritter'}
];

const footer = document.createElement('footer');
const nav = document.createElement('nav');

links.forEach(link => {
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.text;
    if (window.location.pathname === link.href) {
        a.classList.add('active'); // highlights the current page
    }
    nav.appendChild(a);
});

const settings = document.createElement('div');
settings.className = 'settings';

const cogButton = document.createElement('button');
cogButton.type = 'button';
cogButton.className = 'cog-button';
cogButton.textContent = '⚙';
cogButton.setAttribute('aria-label', 'Indstillinger');

const menu = document.createElement('div');
menu.className = 'settings-menu';
menu.hidden = true;

const logoutButton = document.createElement('button');
logoutButton.type = 'button';
logoutButton.textContent = 'Logout';

logoutButton.addEventListener('click', async () => {
    try {
        await fetch('/api/users/logout', {method: 'POST'});
    } catch (error) {
        console.error('Logout failed', error);
    }
    window.location.href = '/';
});

cogButton.addEventListener('click', (event) => {
    event.stopPropagation();
    menu.hidden = !menu.hidden;
});

document.addEventListener('click', () => {
    menu.hidden = true;
})

menu.appendChild(logoutButton);
settings.append(cogButton, menu);

footer.append(nav, settings);
document.body.prepend(footer);


function urlBase64ToUint8Array(base64) {
    const padding = '='.repeat((4 - (base64.length % 4)) % 4);
    const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

async function enableNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        alert('Push notifications are not supported on this device');
        return;
    }
    if ((await Notification.requestPermission()) !== 'granted') return;

    const reg = await navigator.serviceWorker.register('/sw.js');
    const { key } = await (await fetch('/api/push/public-key')).json();

    const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
    });

    const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub),
    });
    alert(res.ok ? 'Notifications enabled' : 'Could not save subscription');
}

document
    .getElementById('enable-notifications')
    .addEventListener('click', enableNotifications);