import {afterAll, beforeEach, beforeAll, expect, test} from "vitest";
import request, {agent} from 'supertest';
import {app} from "../holdbar/app.js";
import mongoose from "mongoose";
const User = require("../holdbar/models/User");
const Item = require("../holdbar/models/Item");

const userA = { email: 'item@example.com', password: 'password123' };
const userB = { email: 'item2@example.com', password: 'password456' };

async function cleanup() {
    const users = await User.find({ email: { $in: [userA.email, userB.email] } });
    await Item.deleteMany({ owner: { $in: users.map(user => user._id) } });
    await User.deleteMany({ email: { $in: [userA.email, userB.email] } });
}

async function loginAgent(user) {
    const agent = request.agent(app);
    await agent.post('/api/users/createuser').send(user);
    const login = await agent.post('/api/users/login').send(user);
    expect(login.status).toBe(200);
    return agent;
}

beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test');
})

beforeEach(cleanup)

afterAll(async () => {
    await cleanup();
    await mongoose.connection.close();
})

test('POST /api/items - should create an item owned by the logged in user', async () => {
    const agent = await loginAgent(userA);
    const dbUser = await User.findOne({ email: userA.email });

    const response = await agent
    .post('/api/items')
    .send({ name: 'mælk', expirationDate: '2026-12-15' });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe('mælk');
    expect(response.body.owner).toBe(dbUser._id.toString());
})

test('POST /api/items - should ignore owner sent in the body', async () => {
    const agent = await loginAgent(userA);
    await loginAgent(userB);
    const dbA = await User.findOne({ email: userA.email });
    const dbB = await User.findOne({ email: userB.email });

    const response = await agent
        .post('/api/items')
        .send({ name: 'mælk', owner: dbB._id });

    expect(response.status).toBe(201);
    expect(response.body.owner).toBe(dbA._id.toString());
})

test('POST /api/items - should fail without a name', async () => {
    const agent = await loginAgent(userA);
    const response = await agent.post('/api/items').send({ expirationDate: '2026-12-15' });

    expect(response.status).toBe(400);
})

test('POST /api/items - should fail when not logged in', async () => {
    const response = await request(app).post('/api/items').send({ name: 'mælk' });

    expect(response.status).toBe(401);
});

test('GET /api/items - should return my items, sorted by expiration', async () => {
    const agentA = await loginAgent(userA);
    const agentB = await loginAgent(userB);

    await agentA.post('/api/items').send({ name: 'late', expirationDate: '2026-12-15' });
    await agentA.post('/api/items').send({ name: 'soon', expirationDate: '2024-12-15' });
    await agentB.post('/api/items').send({ name: 'not mine', expirationDate: '2025-12-15' });

    const response = await agentA.get('/api/items');

    expect(response.status).toBe(200);
    expect(response.body.map((item) => item.name)).toEqual(['soon', 'late']);
})

test('GET /api/items/:id - should return my item', async () => {
    const agent = await loginAgent(userA);
    const created = await agent.post('/api/items').send({ name: 'mælk' });

    const response = await agent.get(`/api/items/${created.body._id}`);

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('mælk');
});

test('GET /api/items/:id - should return 404 for another users item', async () => {
    const agentA = await loginAgent(userA);
    const agentB = await loginAgent(userB);
    const created = await agentA.post('/api/items').send({ name: 'secret' });

    const response = await agentB.get(`/api/items/${created.body._id}`);

    expect(response.status).toBe(404);
});

test('DELETE /api/items/:id - should delete my item', async () => {
    const agent = await loginAgent(userA);
    const created = await agent.post('/api/items').send({ name: 'mælk' });

    const response = await agent.delete(`/api/items/${created.body._id}`);

    expect(response.status).toBe(204);
    expect(await Item.findById(created.body._id)).toBeNull();
});

test('DELETE /api/items/:id - should not delete another users item', async () => {
    const agentA = await loginAgent(userA);
    const agentB = await loginAgent(userB);
    const created = await agentA.post('/api/items').send({ name: 'secret' });

    const response = await agentB.delete(`/api/items/${created.body._id}`);

    expect(response.status).toBe(404);
    expect(await Item.findById(created.body._id)).not.toBeNull();
});

test('GET /api/items - should fail after logout (blacklisted token)', async () => {
    const agent = await loginAgent(userA);
    await agent.post('/api/users/logout');

    const response = await agent.get('/api/items');

    expect(response.status).toBe(401);
});