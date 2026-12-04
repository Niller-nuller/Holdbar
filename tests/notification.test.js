import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import mongoose from 'mongoose';

const sendNotification = vi.fn();
const Item = require('../holdbar/models/item');
const PushSubscription = require('../holdbar/models/PushSubscription');
const { notifyExpiringItems } = require('../holdbar/services/notificationService');

const owner = new mongoose.Types.ObjectId();
const day = 24 * 60 * 60 * 1000;

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/test');
});

beforeEach(async () => {
    await Item.deleteMany({ owner });
    await PushSubscription.deleteMany({ owner });
    sendNotification.mockReset();
    sendNotification.mockResolvedValue({});
});

afterAll(async () => {
    await Item.deleteMany({ owner });
    await PushSubscription.deleteMany({ owner });
    await mongoose.connection.close();
});

async function subscribe() {
    await PushSubscription.create({
        owner,
        endpoint: 'https://push.example/' + Math.random(),
        keys: { p256dh: 'p', auth: 'a' },
    });
}

test('notifies once for an item expiring soon and sets the flag', async () => {
    await subscribe();
    const item = await Item.create({ name: 'mælk', amount: '1', category: 'Mejeri', owner, expirationDate: new Date(Date.now() + day) });

    await notifyExpiringItems(2, sendNotification);
    await notifyExpiringItems(2, sendNotification); // second run must not send again

    expect(sendNotification).toHaveBeenCalledTimes(1);
    expect((await Item.findById(item._id)).expiryNotifiedAt).not.toBeNull();
});

test('does not notify for items far from expiring', async () => {
    await subscribe();
    await Item.create({ name: 'ris', amount: '1', category: 'Kolonial', owner, expirationDate: new Date(Date.now() + 30 * day) });

    await notifyExpiringItems(2, sendNotification);

    expect(sendNotification).not.toHaveBeenCalled();
});

test('keeps the flag empty when the user has no subscription', async () => {
    const item = await Item.create({ name: 'ost', amount: '1', category: 'Mejeri', owner, expirationDate: new Date(Date.now() + day) });

    await notifyExpiringItems(2, sendNotification);

    expect((await Item.findById(item._id)).expiryNotifiedAt).toBeNull();
});

test('removes a dead subscription (410)', async () => {
    await subscribe();
    await Item.create({ name: 'yoghurt', amount: '1', category: 'Mejeri', owner, expirationDate: new Date(Date.now() + day) });
    sendNotification.mockRejectedValueOnce({ statusCode: 410 });

    await notifyExpiringItems(2, sendNotification);

    expect(await PushSubscription.countDocuments({ owner })).toBe(0);
});