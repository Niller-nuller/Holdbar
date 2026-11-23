import {afterAll, beforeAll, beforeEach, expect, test} from 'vitest';
import request from 'supertest';
import {app} from '../holdbar/app.js';
import mongoose from 'mongoose';

const user = {
    email: '',
    password: ''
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

test('POST /api/users/createuser - should create a new user', async () => {
    user.email = 'mark122@livemail.dk'
    user.password = 'password123'

    const response = await request(app)
        .post('/api/users/createuser')
        .send(user);

    expect(response.status).toBe(201);
    expect(response.body.email).toBe(user.email);
});

test('post api/users/createuser - wrong email information', async () => {
    user.email = 'john'
    const response = await request(app).post('/api/users/createuser').send(user);

    expect(response.status).toBe(400);
})

test ('post api/users/createuser - wrong password information', async () => {
    user.password = '666'
    const response = await request(app).post('/api/users/createuser').send(user);

    expect(response.status).toBe(400);
})

