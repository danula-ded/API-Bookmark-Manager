import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';

let token;
beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    const email = `b${Date.now()}@t.com`;
    const res = await request(app).post('/api/auth/register').send({ email, password: 'pass1234' });
    token = res.body.token;
});

afterAll(async () => { await mongoose.connection.close(); });

describe('Bookmarks', () => {
    test('create & list', async () => {
        const create = await request(app)
            .post('/api/bookmarks')
            .set('Authorization', `Bearer ${token}`)
            .send({ url: 'https://example.com', title: 'Ex' });
        expect(create.status).toBe(201);
        const list = await request(app)
            .get('/api/bookmarks')
            .set('Authorization', `Bearer ${token}`);
        expect(list.status).toBe(200);
        expect(Array.isArray(list.body.items)).toBe(true);
    });
});


