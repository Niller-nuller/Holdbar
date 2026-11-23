import { test, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import {app} from '../app.js';
import mongoose from 'mongoose';


beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI||'mongodb://localhost:27017');
})

afterAll(async () => {
    await mongoose.connection.close();
})
test ('POST /api/createuser - should create a new user', async () => {

    const user = {
        email: 'Johan122@livemail.dk',
        password: 'password123'
    }
    const response = await request(app)
        .post('/api/createuser')
        .send(user);
    expect(response.status).toBe(201);
    expect(response.body.email).toBe('Johan122@livemail.dk');
});