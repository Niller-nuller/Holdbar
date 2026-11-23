import { test, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import {app} from '../app.js';
import mongoose from 'mongoose';

const user = {
    email: 'mark122@livemail.dk',
    password: 'password123'
};

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/test');
});

beforeEach(async () => {
    await mongoose.connection.collection('users').deleteOne({ email: user.email });
});

afterAll(async () => {
    await mongoose.connection.collection('users').deleteOne({ email: user.email });
    await mongoose.connection.close();
});

test('POST /api/createuser - should create a new user', async () => {
    const response = await request(app)
        .post('/api/createuser')
        .send(user);

    expect(response.status).toBe(201);
    expect(response.body.email).toBe(user.email);
});