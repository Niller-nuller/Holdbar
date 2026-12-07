// middleware/validators/expirationDate.js
const { createError } = require('../utils/HttpError'); // use the same createError your services use

function validateNotExpired({ field = 'expirationDate', required = true } = {}) {
    return (req, res, next) => {
        const value = req.body?.[field];

        if (value === undefined || value === null || value === '') {
            if (required) return next(createError(400, `${field} is required`));
            return next(); // optional (PATCH): nothing to check
        }

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return next(createError(400, `${field} is not a valid date`));
        }

        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        if (date < startOfToday) {
            return next(createError(400, `${field} has already passed`));
        }

        next();
    };
}

module.exports = { validateNotExpired };