const express = require('express');
const verify = require('../middelwares/verify');
const PushSubscription = require('../models/pushSubscription');

const router = express.Router();

router.get('/public-key', (req, res) => {
    res.json({ key: process.env.VAPID_PUBLIC_KEY });
});

router.post('/subscribe', verify, async (req, res) => {
    try {
        const { endpoint, keys } = req.body;
        if (typeof endpoint !== 'string' || !keys?.p256dh || !keys?.auth) {
            return res.status(400).json({ error: 'Invalid subscription'})
        }
        await PushSubscription.findOneAndUpdate(
            { endpoint },
            { owner: req.user._id, endpoint, keys },
            { upsert: true, runValidators: true }
        );
        res.status(201).json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save subscription' });
    }
})
module.exports = router;
