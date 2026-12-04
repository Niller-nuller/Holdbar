const webpush = require('web-push');
const Item = require('../models/Item');
const PushSubscription = require('../models/PushSubscription.js');

webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
);

async function notifyExpiringItems(daysAhead = 3) {
    const limit = new Date(Date.now() + daysAhead * 24 * 60 * 1000);

    const items = await Item.find({
        expirationDate: {$lte: limit},
        expiryNotifiedAt: null,
    });

    const byOwner = new Map();
    for (const item of items) {
        const key = item.owner.toString();
        if (!byOwner.has(key)) byOwner.set(key, []);
        byOwner.get(key).push(item);
    }

    for (const [ownerId, ownerItems] of byOwner) {
        const subs = await PushSubscription.find({ owner: ownerId });
        if (subs.length === 0) continue;

        const payload = JSON.stringify({
            title: 'Items expiring soon',
            body: ownerItems.map((i) => i.name).join(', '),
            url: '/',
        });

        let delivered = false;
        for (const sub of subs) {
            try {
                await webpush.sendNotification(
                    { endpoint: sub.endpoint, keys: sub.keys },
                    payload
                );
                delivered = true;
            }catch(err) {
                if (err.statusCode === 404 || err.statusCode === 410) {
                    await PushSubscription.deleteOne({ _id: sub._id });
                } else {
                    console.error('Push failed:', err.message);
                }
            }
        }
        if (delivered) {
            await Item.updateMany(
                { _id: { $in: ownerItems.map((i) => i._id) } },
                { expiryNotifiedAt: new Date() }
            )
        }
    }
}

module.exports = { notifyExpiringItems };