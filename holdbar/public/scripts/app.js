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

const enableNotificationsButton = document.getElementById('enable-notifications');
if (enableNotificationsButton) {
    enableNotificationsButton.addEventListener('click', async () => {
        try {
            await enableNotifications();
            alert('Notifikationer er slået til.');
        } catch (error) {
            console.error('Kunne ikke aktivere push-notifikationer:', error);
            alert(`Kunne ikke aktivere notifikationer: ${error.message}`);
        }
    });
}