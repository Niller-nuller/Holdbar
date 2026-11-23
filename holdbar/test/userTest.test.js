import { test, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';

test ('POST /api/createuser - should create a new user', async () => {
    const user = {
        email: 'Johan122@livemail.dk',
        password: 'password123'
    };
    const response = await request(app)
        .post('/api/createuser')
        .send(user);
    expect(response.status).toBe(201);
    expect(response.body.email).toBe('Johan122@livemail.dk');
});