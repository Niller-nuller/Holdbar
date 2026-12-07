
const { HttpError } = require('../utils/httpError');

function errorHandler(err, req, res, next) {
    const status = err?.status ?? err?.statusCode;

    if (Number.isInteger(status) && status >= 400 && status < 600) {
        return res.status(status).json({ message: err.message });
    }

    console.error(err); // unexpected: log it, but don't leak details
    res.status(500).json({ message: 'Internal server error' });
}

module.exports = errorHandler;