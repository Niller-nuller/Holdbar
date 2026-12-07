import {afterAll, beforeEach, beforeAll, expect, test} from "vitest";
import request, {agent} from 'supertest';
import {app} from "../holdbar/app.js";
import mongoose from "mongoose";
const User = require("../holdbar/models/User");
const Item = require("../holdbar/models/item");
const Moriarty = { email: 'item@example.com', password: 'password123' };
const Holmes = { email: 'item2@example.com', password: 'password456' };

async function cleanup() {
    const users = await User.find({ email: { $in: [Moriarty.email, Holmes.email] } });
    await Item.deleteMany({ owner: { $in: users.map(user => user._id) } });
    await User.deleteMany({ email: { $in: [Moriarty.email, Holmes.email] } });
}
const daysFromNow = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
};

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
    .send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: '2026-12-15' });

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
        .send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: '2026-12-15', owner: dbB._id });

    expect(response.status).toBe(201);
    expect(response.body.owner).toBe(dbA._id.toString());
})

test('POST /api/items - should fail without a name', async () => {
    const agent = await loginAgent(Moriarty);
    const response = await agent.post('/api/items').send({ category: 'Mejeri', expirationDate: '2026-12-15' });

    expect(response.status).toBe(400);
})

test('POST /api/items - should fail without a category', async () => {
    const agent = await loginAgent(Moriarty);
    const response = await agent.post('/api/items').send({
        name: 'mælk',
        amount: '1',
        expirationDate: '2026-12-15',
    });

    expect(response.status).toBe(400);
});

test('POST /api/items - should reject an empty or unsupported category', async () => {
    const agent = await loginAgent(Moriarty);
    const item = { name: 'mælk', amount: '1', expirationDate: '2026-12-15' };

    const emptyCategory = await agent.post('/api/items').send({ ...item, category: ' ' });
    const unsupportedCategory = await agent.post('/api/items').send({ ...item, category: 'Snacks' });

    expect(emptyCategory.status).toBe(400);
    expect(unsupportedCategory.status).toBe(400);
});

test('POST /api/items - should fail when not logged in', async () => {
    const response = await request(app).post('/api/items').send({
        name: 'mælk',
        category: 'Mejeri',
        expirationDate: '2026-12-15',
    });

    expect(response.status).toBe(401);
});

//test('GET /api/items - should return my items, sorted by expiration', async () => {
 //   const agentA = await loginAgent(Moriarty);
 //   const agentB = await loginAgent(Holmes);
//
//  await agentA.post('/api/items').send({ name: 'late', amount: '1', category: 'Kolonial', expirationDate: '2026-12-15' });
//    await agentA.post('/api/items').send({ name: 'soon', amount: '1', category: 'Kolonial', expirationDate: '2024-12-15' });
//    await agentB.post('/api/items').send({ name: 'not mine', amount: '1', category: 'Kolonial', expirationDate: '2025-12-15' });

//    const response = await agentA.get('/api/items');

//    expect(response.status).toBe(200);
//    expect(response.body.map((item) => item.name)).toEqual(['soon', 'late']);
//})
test('GET /api/items - should return my items, sorted by expiration (including expired)', async () => {
    const agentA = await loginAgent(Moriarty);
    const agentB = await loginAgent(Holmes);

    const userA = await User.findOne({ email: Moriarty.email });
    const userB = await User.findOne({ email: Holmes.email });
    console.log(userA._id.toString(), userB._id.toString());
    await Item.create({ name: 'late', amount: '1', category: 'Kolonial', expirationDate: new Date('2026-12-15'), owner: userA._id });
    await Item.create({ name: 'soon', amount: '1', category: 'Kolonial', expirationDate: new Date('2024-12-15'), owner: userA._id });
    await Item.create({ name: 'not mine', amount: '1', category: 'Kolonial', expirationDate: new Date('2025-12-15'), owner: userB._id });

    const response = await agentA.get('/api/items');
    const responseB = await agentB.get('/api/items');
    expect(response.status).toBe(200);
    expect(response.body.map((item) => item.name)).toEqual(['soon', 'late']);
    expect(responseB.body.map((item) => item.name)).toEqual(['not mine']);
});

test('GET /api/items/:id - should return my item', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: '2026-12-15' });

    const response = await agent.get(`/api/items/${created.body._id}`);

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('mælk');
});

test('GET /api/items/:id - should return 404 for another users item', async () => {
    const agentA = await loginAgent(Moriarty);
    const agentB = await loginAgent(Holmes);
    const created = await agentA.post('/api/items').send({ name: 'secret', amount: '1', category: 'Kolonial', expirationDate: '2026-12-15' });

    const response = await agentB.get(`/api/items/${created.body._id}`);

    expect(response.status).toBe(404);
});

test('DELETE /api/items/:id - should delete my item', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: '2026-12-15' });

    const response = await agent.delete(`/api/items/${created.body._id}`);

    expect(response.status).toBe(204);
    expect(await Item.findById(created.body._id)).toBeNull();
});

test('DELETE /api/items/:id - should not delete another users item', async () => {
    const agentA = await loginAgent(Moriarty);
    const agentB = await loginAgent(Holmes);
    const created = await agentA.post('/api/items').send({ name: 'secret', amount: '1', category: 'Kolonial', expirationDate: '2026-12-15' });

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
    const created = await agent.post('/api/items').send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: '2026-12-15' });

    const response = await agent.patch(`/api/items/${created.body._id}`).send({
        name: 'updated mælk',
        category: 'Mejeri',
    });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('updated mælk');
    expect(response.body.category).toBe('Mejeri');
})

test('PATCH /api/items/:id - should reject an unsupported category', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({
        name: 'mælk',
        amount: '1',
        category: 'Mejeri',
        expirationDate: '2026-12-15',
    });

    const response = await agent.patch(`/api/items/${created.body._id}`).send({ category: 'Snacks' });

    expect(response.status).toBe(400);
});

test('PATCH /api/items/:id - should not update another users item', async () => {
    const agentA = await loginAgent(Moriarty);
    const agentB = await loginAgent(Holmes);
    const created = await agentA.post('/api/items').send({ name: 'secret', amount: '1', category: 'Kolonial', expirationDate: '2026-12-15' });

    const response = await agentB.patch(`/api/items/${created.body._id}`).send({ name: 'hacked mælk' });

    expect(response.status).toBe(404);
    const item = await Item.findById(created.body._id);
    expect(item.name).toBe('secret');
})

test('PATCH /api/items/:id - should fail with invalid data', async () => {
    const agent = await loginAgent(Moriarty);
    const created = await agent.post('/api/items').send({ name: 'mælk', amount: '1', category: 'Mejeri', expirationDate: '2026-12-15' });

    const response = await agent.patch(`/api/items/${created.body._id}`).send({ expirationDate: 'invalid-date' });

    expect(response.status).toBe(400);
    const item = await Item.findById(created.body._id);
    expect(item.expirationDate.toISOString().startsWith('2026-12-15')).toBe(true);

})

test('GET /api/meals/suggestions - should return a list of dishes based on fridge items', async () => {
   const agentA = await loginAgent(Moriarty);

    await agentA.post('/api/items').send({ name: 'Garlic', amount: '1', category: 'Kolonial', expirationDate: '2026-12-15' });
    await agentA.post('/api/items').send({ name: 'Milk', amount: '1', category: 'Mejeri', expirationDate: '2024-12-15' });
    await agentA.post('/api/items').send({ name: 'Tomato', amount: '1', category: 'Frugt & grønt', expirationDate: '2025-12-15' });

    const response = await agentA.get('/api/meals/mealSuggestions');

    expect(response.status).toBe(200);
    const names = response.body.map((meal) => meal.mealName);
    expect(names.map(n => n.toLowerCase())).toContain('ezme');
});

test('GET /api/meals/suggestions - returns an empty list when the fridge is empty', async () => {
    const agentA = await loginAgent(Moriarty);

    const response = await agentA.get('/api/meals/mealSuggestions');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(0);
});


test('GET /api/meals/suggestions - matches a Danish fridge item to an English dish', async () => {
    const agentA = await loginAgent(Moriarty);

    await agentA.post('/api/items').send({ name: 'Hvidløg', amount: '1', category: 'Frugt & grønt', expirationDate: daysFromNow(10) });

    const response = await agentA.get('/api/meals/mealSuggestions');

    expect(response.status).toBe(200);
    const names = response.body.map((meal) => meal.mealName);
    expect(names.map(n => n.toLowerCase())).toContain('ezme');
});
