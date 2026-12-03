const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const BlackList = require('../models/blacklist');

function reject(req, res, message) {
    if (req.originalUrl.startsWith('/api')) {
        return res.status(401).json({ message });
    }
    return res.redirect('/');
}

async function verify(req, res, next) {
    try {
        const token = req.cookies?.SessionID; // use whatever name you set at login
        if (!token) {
            return reject(req, res, 'Authorization required');
        }

        if (await BlackList.findOne({ token })) {
            return reject(req, res, 'This session has expired, please log in again');
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.SECRET_ACCESS_TOKEN);
        } catch (err) {
            return reject(req, res, 'This session has expired. Please log in again');
        }

        const user = await User.findById(decoded.id).select('-password').lean();
        if (!user) {
            return reject(req, res, 'User no longer exists');
        }

        req.user = user;
        next();
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

module.exports = verify;