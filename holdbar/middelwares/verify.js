const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const BlackList = require('../models/blacklist');

async function verify(req, res, next) {
    try {
        const token = req.cookies?.SessionID; // use whatever name you set at login
        if (!token) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        if (await BlackList.findOne({ token })) {
            return res.status(401).json({ message: 'This session has expired. Please log in again' });
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.SECRET_ACCESS_TOKEN);
        } catch (err) {
            return res.status(401).json({ message: 'This session has expired. Please log in again' });
        }

        const user = await User.findById(decoded.id).select('-password').lean();
        if (!user) {
            return res.status(401).json({ message: 'User no longer exists' });
        }

        req.user = user;
        next();
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

module.exports = verify;