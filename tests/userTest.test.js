import {afterAll, beforeAll, beforeEach, expect, test} from 'vitest';
import request from 'supertest';
import {app} from '../holdbar/app.js';
import mongoose from 'mongoose';
const  User = require('../holdbar/models/User');
const jwt = require('jsonwebtoken');
const blacklist = require('../holdbar/models/blacklist');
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

test ('post api/users/login - should get session token', async () => {
    user.email = 'john@gmail.com'
    user.password = '66666666'

    await request(app).post('/api/users/createuser').send(user);
    const response = await request(app).post('/api/users/login').send(user);

    expect(response.status).toBe(200);

    const header = response.headers['set-cookie'];
    expect(Array.isArray(header)).toBe(true);
    expect(header[0]).toBeTypeOf('string');
})

test ('post api/users/login - correct session token', async () => {
    user.email = 'john@gmail.com'
    user.password = '66666666'

    await request(app).post('/api/users/createuser').send(user);
    const response = await request(app).post('/api/users/login').send(user);

    const cookie = response.headers['set-cookie'];
    const token = cookie[0].split(';')[0].split('=')[1];
    const decoded = jwt.verify(token, process.env.SECRET_ACCESS_TOKEN);
    const user2 = await User.findById(decoded.id);
    expect(user2.email).toBe(user.email);})

test ('get api/users/me - should return user from verify', async () => {
    const agent = request.agent(app);
    user.email = 'john@gmail.com'
    user.password = '66666666'

    await agent.post('/api/users/createuser').send(user);
    await agent.post('/api/users/login').send(user);

    const response = await agent.get('/api/users/me');
    expect (response.status).toBe(200);
    expect (response.body.email).toBe(user.email);
    expect (response.body.password).toBeUndefined();
})
test ('get api/users/logout - should fail as no login has happened', async () => {
    const response = await request(app).post('/api/users/logout');
    expect(response.status).toBe(204);
})


test ('get api/users/logout - should blackList token', async () => {
    const agent = request.agent(app);
    user.email = 'john@gmail.com'
    user.password = '66666666'

    await agent.post('/api/users/createuser').send(user);
    const login = await agent.post('/api/users/login').send(user);

    const cookie = login.headers['set-cookie'].map((c) => c.split(';')[0]);

    const token = cookie[0].split('=').slice(1).join('=')

    expect(await blacklist.findOne({ token})).toBeNull();

    const response = await agent.post('/api/users/logout');

    expect(response.status).toBe(200);
    expect(response.headers['clear-site-data']).toBe('cookies')

    const entry = await blacklist.findOne({ token: token})
    expect(entry).not.toBeNull();
    expect(entry.token).toBe(token);
})