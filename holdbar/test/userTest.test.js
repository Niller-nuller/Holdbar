import { test, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import {app} from '../app.js';
import mongoose from 'mongoose';
import '.env'

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
})

afterAll(async () => {
    await mongoose.connection.close();
})
test ('POST /api/createuser - should create a new user', async () => {

    const response = await request(app)
        .post('/api/createuser')
        .send('Johan122@livemail.dk', 'password123');
    expect(response.status).toBe(201);
    expect(response.body.email).toBe('Johan122@livemail.dk');
});