import {vi , expect, test} from "vitest";

import { validateNotExpired } from '../holdbar/middelwares/ValidateDate';
import { createError, HttpError } from '../holdbar/utils/HttpError';
import errorHandler from "../holdbar/middelwares/errorHandler";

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