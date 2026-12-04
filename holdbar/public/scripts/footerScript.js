const links = [
    { href: '/frontPage', text: 'Forside' },
    { href: '/frigde', text: 'Køleskab' },
    { href: '/meals', text: 'Retter' },
    { href: '/favourites', text: 'Favoritter'}
];

function urlBase64ToUint8Array(base64) {
    const padding = '='.repeat((4 - (base64.length % 4)) % 4);
    const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

async function enableNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        throw new Error('Denne browser understøtter ikke push-notifikationer.');
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
        throw new Error(`Notifikationstilladelse blev ikke givet (${permission}).`);
    }

    await navigator.serviceWorker.register('/sw.js');
    const reg = await navigator.serviceWorker.ready;
    const keyResponse = await fetch('/api/push/public-key');
    if (!keyResponse.ok) {
        throw new Error(`Kunne ikke hente push-nøglen (HTTP ${keyResponse.status}).`);
    }
    const { key } = await keyResponse.json();
    if (!key) {
        throw new Error('Serveren mangler en VAPID public key.');
    }

    const sub = await reg.pushManager.getSubscription()
        || await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(key),
        });

    const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub),
    });
    if (!res.ok) {
        throw new Error(`Kunne ikke gemme abonnementet (HTTP ${res.status}).`);
    }
}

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

const notifyButton = document.createElement('button');
notifyButton.type = 'button';
notifyButton.className = 'notify';
notifyButton.textContent = 'Aktiver udløbsnotifikationer';

notifyButton.addEventListener('click', async () => {
    try {
        await enableNotifications();
        alert('Notifikationer er slået til.');
    } catch (error) {
        console.error('Kunne ikke aktivere push-notifikationer:', error);
        alert(`Kunne ikke aktivere notifikationer: ${error.message}`);
    }
});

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

menu.append(notifyButton, logoutButton);
settings.append(cogButton, menu);

footer.append(nav, settings);
document.body.prepend(footer);
