// utils/httpError.js
class HttpError extends Error {
    constructor(status, message, options = {}) {
        super(message, { cause: options.cause });
        this.name = 'HttpError';
        this.status = status;
        this.statusCode = status; // so code that reads either name keeps working
    }
}

// keeps the old call style: createError(404, 'Item not found')
function createError(status, message, cause) {
    return new HttpError(status, message, { cause });
}

module.exports = { HttpError, createError };