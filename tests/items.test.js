import {afterAll, beforeEach, beforeAll, expect, test} from "vitest";
import request, {agent} from 'supertest';
import {app} from "../holdbar/app.js";
import mongoose from "mongoose";
const User = require("../holdbar/models/User");
const Item = require("../holdbar/models/item");

const Moriarty = { email: 'item@example.com', password: 'password123' };
const Holmes = { email: 'item2@example.com', password: 'password456' };

function dateOffset(days) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Copenhagen',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    const date = new Date(`${values.year}-${values.month}-${values.day}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

async function cleanup() {
    const users = await User.find({ email: { $in: [Moriarty.email, Holmes.email] } });
    await Item.deleteMany({ owner: { $in: users.map(user => user._id) } });
    await User.deleteMany({ email: { $in: [Moriarty.email, Holmes.email] } });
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
    const agent = await loginAgent(Moriarty);
    const dbUser = await User.findOne({ email: Moriarty.email });

    const response = await agent
    .post('/api/items')
    .send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: dateOffset(10) });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe('mælk');
    expect(response.body.category).toBe('Mejeri');
    expect(response.body.owner).toBe(dbUser._id.toString());
})

test('POST /api/items - should ignore owner sent in the body', async () => {
    const agent = await loginAgent(Moriarty);
    await loginAgent(Holmes);
    const dbA = await User.findOne({ email: Moriarty.email });
    const dbB = await User.findOne({ email: Holmes.email });

    const response = await agent
        .post('/api/items')
        .send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: dateOffset(10), owner: dbB._id });

    expect(response.status).toBe(201);
    expect(response.body.owner).toBe(dbA._id.toString());
})

test('POST /api/items - should fail without a name', async () => {
    const agent = await loginAgent(Moriarty);
    const response = await agent.post('/api/items').send({ expirationDate: dateOffset(10) });

    expect(response.status).toBe(400);
})

test('POST /api/items - should reject a category outside the allowed list', async () => {
    const agent = await loginAgent(Moriarty);
    const response = await agent.post('/api/items').send({
        name: 'mælk',
        amount: '1',
        category: 'Ugyldig kategori',
        expirationDate: dateOffset(10),
    });

    expect(response.status).toBe(400);
});

test('POST /api/items - should require a category', async () => {
    const agent = await loginAgent(Moriarty);
    const response = await agent.post('/api/items').send({
        name: 'mælk',
        amount: '1',
        expirationDate: dateOffset(10),
    });

    expect(response.status).toBe(400);
});

test.each(['0', '-1', '1.5', '2 liters'])('POST /api/items - should reject an invalid unit count (%s)', async (amount) => {
    const agent = await loginAgent(Moriarty);
    const response = await agent.post('/api/items').send({
        name: 'mælk',
        amount,
        category: 'Mejeri',
        expirationDate: dateOffset(10),
    });

    expect(response.status).toBe(400);
});

test('POST /api/items - should reject an expiration date in the past', async () => {
    const agent = await loginAgent(Moriarty);
    const response = await agent.post('/api/items').send({
        name: 'mælk',
        amount: '1',
        category: 'Mejeri',
        expirationDate: dateOffset(-1),
    });

    expect(response.status).toBe(400);
});

test('POST /api/items - should fail when not logged in', async () => {
    const response = await request(app).post('/api/items').send({ name: 'mælk', expirationDate: dateOffset(10) });

    expect(response.status).toBe(401);
});

test('GET /api/items - should return my items, sorted by expiration', async () => {
    const agentA = await loginAgent(Moriarty);
    const agentB = await loginAgent(Holmes);

    await agentA.post('/api/items').send({ name: 'late', amount: '1', category: 'Andet', expirationDate: dateOffset(20) });
    await agentA.post('/api/items').send({ name: 'soon', amount: '1', category: 'Andet', expirationDate: dateOffset(5) });
    await agentB.post('/api/items').send({ name: 'not mine', amount: '1', category: 'Andet', expirationDate: dateOffset(10) });

    const response = await agentA.get('/api/items');

    expect(response.status).toBe(200);
    expect(response.body.map((item) => item.name)).toEqual(['soon', 'late']);
})

test('GET /api/items/:id - should return my item', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: dateOffset(10) });

    const response = await agent.get(`/api/items/${created.body._id}`);

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('mælk');
});

test('GET /api/items/:id - should return 404 for another users item', async () => {
    const agentA = await loginAgent(Moriarty);
    const agentB = await loginAgent(Holmes);
    const created = await agentA.post('/api/items').send({ name: 'secret', amount: '1', category: 'Andet', expirationDate: dateOffset(10) });

    const response = await agentB.get(`/api/items/${created.body._id}`);

    expect(response.status).toBe(404);
});

test('DELETE /api/items/:id - should delete my item', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: dateOffset(10) });

    const response = await agent.delete(`/api/items/${created.body._id}`);

    expect(response.status).toBe(204);
    expect(await Item.findById(created.body._id)).toBeNull();
});

test('DELETE /api/items/:id - should not delete another users item', async () => {
    const agentA = await loginAgent(Moriarty);
    const agentB = await loginAgent(Holmes);
    const created = await agentA.post('/api/items').send({ name: 'secret', amount: '1', category: 'Andet', expirationDate: dateOffset(10) });

    const response = await agentB.delete(`/api/items/${created.body._id}`);

    expect(response.status).toBe(404);
    expect(await Item.findById(created.body._id)).not.toBeNull();
});

test('GET /api/items - should fail after logout (blacklisted token)', async () => {
    const agent = await loginAgent(Moriarty);
    await agent.post('/api/users/logout');

    const response = await agent.get('/api/items');

    expect(response.status).toBe(401);
});

test('PATCH /api/items/:id - should update my item', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: dateOffset(10) });

    const response = await agent.patch(`/api/items/${created.body._id}`).send({
        name: 'updated mælk',
        category: 'Kolonial',
    });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('updated mælk');
    expect(response.body.category).toBe('Kolonial');
})

test('PATCH /api/items/:id - should not update another users item', async () => {
    const agentA = await loginAgent(Moriarty);
    const agentB = await loginAgent(Holmes);
    const created = await agentA.post('/api/items').send({ name: 'secret', amount: '1', category: 'Andet', expirationDate: dateOffset(10) });

    const response = await agentB.patch(`/api/items/${created.body._id}`).send({ name: 'hacked mælk' });

    expect(response.status).toBe(404);
    const item = await Item.findById(created.body._id);
    expect(item.name).toBe('secret');
})

test('PATCH /api/items/:id - should fail with invalid data', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: dateOffset(10) });

    const response = await agent.patch(`/api/items/${created.body._id}`).send({ expirationDate: 'invalid-date' });

    expect(response.status).toBe(400);
    const item = await Item.findById(created.body._id);
    expect(item.expirationDate.toISOString().startsWith(dateOffset(10))).toBe(true);

})

test('PATCH /api/items - should reject a non-positive amount', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({
        name: 'mælk',
        amount: '1',
        category: 'Mejeri',
        expirationDate: dateOffset(10),
    });

    const response = await agent.patch(`/api/items/${created.body._id}`).send({ amount: '1.5' });

    expect(response.status).toBe(400);
    expect((await Item.findById(created.body._id)).amount).toBe('1');
});

test('PATCH /api/items - should reject a past expiration date', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({
        name: 'mælk',
        amount: '1',
        category: 'Mejeri',
        expirationDate: dateOffset(10),
    });

    const response = await agent.patch(`/api/items/${created.body._id}`).send({
        expirationDate: dateOffset(-1),
    });

    expect(response.status).toBe(400);
    expect((await Item.findById(created.body._id)).expirationDate.toISOString().startsWith(dateOffset(10))).toBe(true);
});

test('GET /api/meals/suggestions - should return a list of dishes based on fridge items', async () => {
   const agentA = await loginAgent(Moriarty);

    await agentA.post('/api/items').send({ name: 'Garlic', amount: '1', category: 'Frugt og grønt', expirationDate: dateOffset(10) });
    await agentA.post('/api/items').send({ name: 'Milk', amount: '1', category: 'Mejeri', expirationDate: dateOffset(5) });
    await agentA.post('/api/items').send({ name: 'Tomato', amount: '1', category: 'Frugt og grønt', expirationDate: dateOffset(7) });

    const response = await agentA.get('/api/meals/suggestions');

    expect(response.status).toBe(200);
    const names = response.body.map((meal) => meal.mealName);
    expect(names.map(n => n.toLowerCase())).toContain('ezme');
});

test('GET /api/meals/suggesttions - should return nothing as not items are in the users fridge', async () => {
    const agentA = await loginAgent(Moriarty);

    const response = await agentA.get('/api/meals/suggestions');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(0);
});