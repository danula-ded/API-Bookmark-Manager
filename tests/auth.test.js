import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';

describe('Auth', () => {
    beforeAll(async () => { await mongoose.connect(process.env.MONGODB_URI); });
    afterAll(async () => { await mongoose.connection.close(); });

    test('register & login', async () => {
        const email = `user${Date.now()}@test.com`;
        const password = 'password123';

        const reg = await request(app).post('/api/auth/register').send({ email, password, name: 'Test' });
        expect(reg.status).toBe(201);
        expect(reg.body.token).toBeDefined();

        const login = await request(app).post('/api/auth/login').send({ email, password });
        expect(login.status).toBe(200);
        expect(login.body.token).toBeDefined();
    });
});


