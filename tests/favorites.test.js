import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import request from 'supertest';
import { app } from '../holdbar/app.js';
import mongoose from 'mongoose';
const User = require('../holdbar/models/User');
const Favorite = require('../holdbar/models/favorite');
const mealService = require('../holdbar/services/mealService');


const userA = { email: 'favtesta@livemail.dk', password: '66666666' };
const userB = { email: 'favtestb@livemail.dk', password: '66666666' };

const fakeMeal = {
    idMeal: '52772',
    strMeal: 'Teriyaki Chicken Casserole',
    strMealThumb: 'https://example.com/teriyaki.jpg',
};

async function cleanup() {
    const users = await User.find({ email: { $in: [userA.email, userB.email] } });
    await Favorite.deleteMany({ owner: { $in: users.map((u) => u._id) } });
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
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/test');
});

beforeEach(async () => {
    await cleanup();
    vi.restoreAllMocks();
    vi.spyOn(mealService, 'getMealDetails').mockImplementation(async (id) => {
        if (id === fakeMeal.idMeal) return [fakeMeal];
        const error = new Error(`No meal found with ID "${id}"`);
        error.statusCode = 404;
        throw error;
    });
});

afterAll(async () => {
    await cleanup();
    await mongoose.connection.close();
});

test('POST /api/favorites - should add a favorite', async () => {

    const agent = await loginAgent(userA);
    const dbUser = await User.findOne({ email: userA.email });

    const response = await agent.post('/api/favorites').send({ mealId: '52772' });
    console.log(response.status, response.body);


    expect(response.status).toBe(201);
    expect(response.body.name).toBe(fakeMeal.strMeal);
    expect(response.body.owner).toBe(dbUser._id.toString());
});

test('POST /api/favorites - should return 409 for a duplicate', async () => {
    const agent = await loginAgent(userA);
    await agent.post('/api/favorites').send({ mealId: '52772' });

    const response = await agent.post('/api/favorites').send({ mealId: '52772' });

    expect(response.status).toBe(409);
});

test('POST /api/favorites - should return 404 for an unknown meal', async () => {
    const agent = await loginAgent(userA);
    const response = await agent.post('/api/favorites').send({ mealId: '999999' });

    expect(response.status).toBe(404);
});

test('POST /api/favorites - should return 400 without mealId', async () => {
    const agent = await loginAgent(userA);
    const response = await agent.post('/api/favorites').send({});

    expect(response.status).toBe(400);
});

test('POST /api/favorites - should fail when not logged in', async () => {
    const response = await request(app).post('/api/favorites').send({ mealId: '52772' });

    expect(response.status).toBe(401);
});

test('POST /api/favorites - two users can favorite the same meal', async () => {
    const agentA = await loginAgent(userA);
    const agentB = await loginAgent(userB);

    const a = await agentA.post('/api/favorites').send({ mealId: '52772' });
    const b = await agentB.post('/api/favorites').send({ mealId: '52772' });

    expect(a.status).toBe(201);
    expect(b.status).toBe(201);
});

test('GET /api/favorites - should only return my favorites', async () => {
    const agentA = await loginAgent(userA);
    const agentB = await loginAgent(userB);
    await agentA.post('/api/favorites').send({ mealId: '52772' });

    const mine = await agentA.get('/api/favorites');
    const theirs = await agentB.get('/api/favorites');

    expect(mine.status).toBe(200);
    expect(mine.body).toHaveLength(1);
    expect(theirs.body).toEqual([]);
});

test('DELETE /api/favorites/:mealId - should remove my favorite', async () => {
    const agent = await loginAgent(userA);
    await agent.post('/api/favorites').send({ mealId: '52772' });

    const response = await agent.delete('/api/favorites/52772');

    expect(response.status).toBe(204);
    const list = await agent.get('/api/favorites');
    expect(list.body).toEqual([]);
});

test('DELETE /api/favorites/:mealId - should not remove another users favorite', async () => {
    const agentA = await loginAgent(userA);
    const agentB = await loginAgent(userB);
    await agentA.post('/api/favorites').send({ mealId: '52772' });

    const response = await agentB.delete('/api/favorites/52772');

    expect(response.status).toBe(404);
    const list = await agentA.get('/api/favorites');
    expect(list.body).toHaveLength(1);
});