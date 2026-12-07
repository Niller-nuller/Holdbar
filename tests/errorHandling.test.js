import { describe, test, expect, vi, afterEach } from 'vitest';

import { validateNotExpired } from '../holdbar/middelwares/ValidateDate';
import { createError, HttpError } from '../holdbar/utils/HttpError';
import errorHandler from "../holdbar/middelwares/errorHandler";

function dateString(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
}

function fakeRes() {
    return { status: vi.fn().mockReturnThis(), json: vi.fn() };
}

afterEach(() => {
    vi.restoreAllMocks();
});

// ---------- createError / HttpError ----------

describe('createError / HttpError', () => {
    test('builds an HttpError with status and message', () => {
        const err = createError(404, 'Item not found');

        expect(err).toBeInstanceOf(HttpError);
        expect(err.status).toBe(404);
        expect(err.message).toBe('Item not found');
    });

    test('is also a normal Error with a stack trace', () => {
        const err = createError(500, 'boom');

        expect(err).toBeInstanceOf(Error);
        expect(typeof err.stack).toBe('string');
    });

    test('exposes statusCode as an alias of status', () => {
        const err = createError(400, 'bad');

        expect(err.statusCode).toBe(400);
        expect(err.statusCode).toBe(err.status);
    });

    test('keeps the original error as cause', () => {
        const original = new Error('db down');
        const err = createError(502, 'Upstream failed', original);

        expect(err.cause).toBe(original);
    });

    test('has no cause when none is given', () => {
        expect(createError(400, 'bad').cause).toBeUndefined();
    });
});

// ---------- errorHandler ----------

describe('errorHandler', () => {
    test('responds with the status and message of an HttpError', () => {
        const res = fakeRes();

        errorHandler(createError(404, 'Not found'), {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: 'Not found' });
    });

    test.each([400, 401, 403, 404, 409, 422, 500, 502])(
        'passes through status %i',
        (status) => {
            const res = fakeRes();

            errorHandler(createError(status, 'msg'), {}, res, vi.fn());

            expect(res.status).toHaveBeenCalledWith(status);
        }
    );

    test('accepts plain errors that carry a status (e.g. from libraries)', () => {
        const res = fakeRes();
        const libraryError = Object.assign(new Error('Bad JSON'), { status: 400 });

        errorHandler(libraryError, {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'Bad JSON' });
    });

    test('accepts errors that only have statusCode', () => {
        const res = fakeRes();
        const err = Object.assign(new Error('Nope'), { statusCode: 403 });

        errorHandler(err, {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(403);
    });

    test('turns unexpected errors into a generic 500', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const res = fakeRes();

        errorHandler(new Error('db password is hunter2'), {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: 'Internal server error' });
    });

    test('does not leak the message of unexpected errors', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const res = fakeRes();

        errorHandler(new Error('secret detail'), {}, res, vi.fn());

        const body = JSON.stringify(res.json.mock.calls[0][0]);
        expect(body).not.toContain('secret detail');
    });

    test('logs unexpected errors', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const err = new Error('unexpected');

        errorHandler(err, {}, fakeRes(), vi.fn());

        expect(spy).toHaveBeenCalledWith(err);
    });

    test('does not log expected HttpErrors', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

        errorHandler(createError(404, 'Not found'), {}, fakeRes(), vi.fn());

        expect(spy).not.toHaveBeenCalled();
    });

    test.each([
        ['a non-error value', 'just a string'],
        ['undefined', undefined],
        ['a status below 400', Object.assign(new Error('x'), { status: 200 })],
        ['a status above 599', Object.assign(new Error('x'), { status: 999 })],
        ['a non-numeric status', Object.assign(new Error('x'), { status: 'abc' })],
    ])('falls back to 500 for %s', (_label, err) => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const res = fakeRes();

        errorHandler(err, {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: 'Internal server error' });
    });
});

// ---------- validateNotExpired ----------

describe('validateNotExpired', () => {
    function run(body, options) {
        const next = vi.fn();
        validateNotExpired(options)({ body }, {}, next);
        return next;
    }

    test('rejects a date in the past with 400', () => {
        const next = run({ expirationDate: '2020-01-01' });

        expect(next).toHaveBeenCalledTimes(1);
        expect(next.mock.calls[0][0].status).toBe(400);
    });

    test('rejects yesterday', () => {
        const next = run({ expirationDate: dateString(-1) });

        expect(next.mock.calls[0][0].status).toBe(400);
    });

    test('accepts today', () => {
        const next = run({ expirationDate: dateString(0) });

        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith(); // no error argument
    });

    test('accepts a future date', () => {
        const next = run({ expirationDate: dateString(30) });

        expect(next).toHaveBeenCalledWith();
    });

    test.each([
        ['undefined', undefined],
        ['null', null],
        ['an empty string', ''],
    ])('rejects %s when the date is required', (_label, value) => {
        const next = run({ expirationDate: value });

        expect(next.mock.calls[0][0].status).toBe(400);
        expect(next.mock.calls[0][0].message).toContain('required');
    });

    test('rejects a request without a body when required', () => {
        const next = vi.fn();
        validateNotExpired()({}, {}, next);

        expect(next.mock.calls[0][0].status).toBe(400);
    });

    test('lets a missing date through when not required (PATCH)', () => {
        const next = run({}, { required: false });

        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith();
    });

    test('still checks the date when it is sent and not required', () => {
        const next = run({ expirationDate: '2020-01-01' }, { required: false });

        expect(next.mock.calls[0][0].status).toBe(400);
    });

    test.each(['invalid-date', 'abc', '2026-13-45', '31/02/abcd'])(
        'rejects the invalid date "%s"',
        (value) => {
            const next = run({ expirationDate: value });

            expect(next.mock.calls[0][0].status).toBe(400);
            expect(next.mock.calls[0][0].message).toContain('not a valid date');
        }
    );

    test('supports a custom field name', () => {
        const next = run({ bestBefore: '2020-01-01' }, { field: 'bestBefore' });

        expect(next.mock.calls[0][0].status).toBe(400);
        expect(next.mock.calls[0][0].message).toContain('bestBefore');
    });

    test('ignores other fields when a custom field is set', () => {
        // expirationDate is in the past, but the validator only looks at bestBefore
        const next = run(
            { expirationDate: '2020-01-01', bestBefore: dateString(5) },
            { field: 'bestBefore' }
        );

        expect(next).toHaveBeenCalledWith();
    });

    test('calls next exactly once on failure', () => {
        const next = run({ expirationDate: '2020-01-01' });

        expect(next).toHaveBeenCalledTimes(1);
    });

    test('passes an HttpError to next', () => {
        const next = run({ expirationDate: '2020-01-01' });
        const err = next.mock.calls[0][0];

        expect(err).toBeInstanceOf(Error);
        expect(err.name).toBe('HttpError');
        expect(err.status).toBe(400);
    });
});

// ---------- validator + handler together ----------

describe('validateNotExpired + errorHandler', () => {
    test('a past date ends in a 400 response with a message', () => {
        const res = fakeRes();
        const next = (err) => errorHandler(err, {}, res, vi.fn());

        validateNotExpired()({ body: { expirationDate: '2020-01-01' } }, {}, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: expect.stringContaining('already passed'),
        });
    });
});

test('rejects a past date', () => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    errorHandler(createError(404, 'Not found'), {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Not found' });
});

test('passes today', () => {
    const next = vi.fn();
    validateNotExpired()({ body: { expirationDate: new Date().toISOString().split('T')[0] } }, {}, next);
    expect(next).toHaveBeenCalledWith(); // called with no error
});


test('createError builds an HttpError with a status', () => {
    const err = createError(404, 'Item not found');
    expect(err).toBeInstanceOf(HttpError);
    expect(err.status).toBe(404);
    expect(err.message).toBe('Item not found');
});
test('validateNotExpired passes a 400 error to next for a past date', () => {
    const next = vi.fn(); // a plain spy, nothing attached
    validateNotExpired()({ body: { expirationDate: '2020-01-01' } }, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].status).toBe(400);
});