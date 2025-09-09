import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';

let token;
let userId;

beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);

    // Create a test user and get token
    const response = await request(app).post('/api/auth/register').send({
        email: `test${Date.now()}@example.com`,
        password: 'password123',
        name: 'Test User',
    });
    token = response.body.token;
    userId = response.body.user.id;
});

afterAll(async () => {
    await mongoose.connection.close();
});

beforeEach(async () => {
    // Clean up shortlinks collection before each test
    await mongoose.connection.db.collection('shortlinks').deleteMany({});
});

describe('Shortener', () => {
    describe('POST /api/shorten', () => {
        test('should create a short URL successfully', async () => {
            const shortData = {
                url: 'https://example.com',
            };

            const response = await request(app)
                .post('/api/shorten')
                .set('Authorization', `Bearer ${token}`)
                .send(shortData);

            expect(response.status).toBe(201);
            expect(response.body.shortCode).toBeDefined();
            expect(response.body.originalUrl).toBe(shortData.url);
            expect(response.body.userId).toBe(userId);
            expect(response.body.clicks).toBe(0);
            expect(response.body.clickHistory).toHaveLength(0);
        });

        test('should create short URL with expiration', async () => {
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 7);

            const shortData = {
                url: 'https://example.com',
                expiresAt: futureDate.toISOString(),
            };

            const response = await request(app)
                .post('/api/shorten')
                .set('Authorization', `Bearer ${token}`)
                .send(shortData);

            expect(response.status).toBe(201);
            expect(response.body.expiresAt).toBeDefined();
        });

        test('should create short URL linked to bookmark', async () => {
            // First create a bookmark
            const bookmarkResponse = await request(app)
                .post('/api/bookmarks')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    url: 'https://example.com',
                    title: 'Test Bookmark',
                });

            const shortData = {
                url: 'https://example.com',
                bookmarkId: bookmarkResponse.body._id,
            };

            const response = await request(app)
                .post('/api/shorten')
                .set('Authorization', `Bearer ${token}`)
                .send(shortData);

            expect(response.status).toBe(201);
            expect(response.body.bookmarkId).toBe(bookmarkResponse.body._id);
        });

        test('should fail with invalid URL', async () => {
            const shortData = {
                url: 'not-a-url',
            };

            const response = await request(app)
                .post('/api/shorten')
                .set('Authorization', `Bearer ${token}`)
                .send(shortData);

            expect(response.status).toBe(400);
            expect(response.body.errors).toBeDefined();
        });

        test('should fail with invalid expiration date', async () => {
            const shortData = {
                url: 'https://example.com',
                expiresAt: 'invalid-date',
            };

            const response = await request(app)
                .post('/api/shorten')
                .set('Authorization', `Bearer ${token}`)
                .send(shortData);

            expect(response.status).toBe(400);
            expect(response.body.errors).toBeDefined();
        });

        test('should fail without authentication', async () => {
            const shortData = {
                url: 'https://example.com',
            };

            const response = await request(app)
                .post('/api/shorten')
                .send(shortData);

            expect(response.status).toBe(401);
        });
    });

    describe('GET /api/urls', () => {
        beforeEach(async () => {
            // Create test short URLs
            const urls = [
                'https://example1.com',
                'https://example2.com',
                'https://example3.com',
            ];

            for (const url of urls) {
                await request(app)
                    .post('/api/shorten')
                    .set('Authorization', `Bearer ${token}`)
                    .send({ url });
            }
        });

        test('should list all short URLs for user', async () => {
            const response = await request(app)
                .get('/api/urls')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.items).toHaveLength(3);
            expect(response.body.items[0].originalUrl).toBeDefined();
            expect(response.body.items[0].shortCode).toBeDefined();
        });

        test('should fail without authentication', async () => {
            const response = await request(app).get('/api/urls');

            expect(response.status).toBe(401);
        });
    });

    describe('GET /api/urls/:id/stats', () => {
        let shortLinkId;

        beforeEach(async () => {
            const response = await request(app)
                .post('/api/shorten')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    url: 'https://example.com',
                });
            shortLinkId = response.body._id;
        });

        test('should get short URL stats', async () => {
            const response = await request(app)
                .get(`/api/urls/${shortLinkId}/stats`)
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body._id).toBe(shortLinkId);
            expect(response.body.clicks).toBe(0);
            expect(response.body.clickHistory).toHaveLength(0);
        });

        test('should fail with invalid id', async () => {
            const response = await request(app)
                .get('/api/urls/invalid-id/stats')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(400);
            expect(response.body.errors).toBeDefined();
        });

        test('should fail with non-existent id', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            const response = await request(app)
                .get(`/api/urls/${fakeId}/stats`)
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(404);
            expect(response.body.message).toBe('Not found');
        });
    });

    describe('GET /api/s/:shortCode', () => {
        let shortCode;

        beforeEach(async () => {
            const response = await request(app)
                .post('/api/shorten')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    url: 'https://example.com',
                });
            shortCode = response.body.shortCode;
        });

        test('should redirect to original URL', async () => {
            const response = await request(app)
                .get(`/api/s/${shortCode}`)
                .expect(302);

            expect(response.headers.location).toBe('https://example.com');
        });

        test('should increment click count', async () => {
            // Make a redirect request
            await request(app).get(`/api/s/${shortCode}`);

            // Check stats
            const shortLink = await mongoose.connection.db
                .collection('shortlinks')
                .findOne({ shortCode });

            expect(shortLink.clicks).toBe(1);
            expect(shortLink.clickHistory).toHaveLength(1);
        });

        test('should record click history', async () => {
            await request(app)
                .get(`/api/s/${shortCode}`)
                .set('User-Agent', 'Test Agent');

            const shortLink = await mongoose.connection.db
                .collection('shortlinks')
                .findOne({ shortCode });

            expect(shortLink.clickHistory[0].userAgent).toBe('Test Agent');
            expect(shortLink.clickHistory[0].timestamp).toBeDefined();
        });

        test('should fail with non-existent short code', async () => {
            const response = await request(app)
                .get('/api/s/nonexistent');

            expect(response.status).toBe(404);
            expect(response.text).toBe('Not found');
        });

        test('should fail with expired short code', async () => {
            // Create an expired short link
            const pastDate = new Date();
            pastDate.setDate(pastDate.getDate() - 1);

            const response = await request(app)
                .post('/api/shorten')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    url: 'https://example.com',
                    expiresAt: pastDate.toISOString(),
                });

            const expiredShortCode = response.body.shortCode;

            const redirectResponse = await request(app)
                .get(`/api/s/${expiredShortCode}`);

            expect(redirectResponse.status).toBe(410);
            expect(redirectResponse.text).toBe('Link expired');
        });
    });
});
