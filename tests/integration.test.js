import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';

beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe('Health Check', () => {
    test('GET /api/health should return status ok', async () => {
        const response = await request(app).get('/api/health');

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: 'ok' });
    });
});

describe('Error Handling', () => {
    test('should return 404 for non-existent routes', async () => {
        const response = await request(app).get('/api/nonexistent');

        expect(response.status).toBe(404);
        expect(response.body.message).toContain('Not Found');
    });

    test('should return 404 for non-existent API routes', async () => {
        const response = await request(app).get('/api/bookmarks/nonexistent');

        expect(response.status).toBe(401); // Should be unauthorized, not 404
    });

    test('should handle malformed JSON', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .set('Content-Type', 'application/json')
            .send('{"invalid": json}');

        expect(response.status).toBe(400);
    });
});

describe('Rate Limiting', () => {
    test('should handle multiple requests', async () => {
        const requests = Array(5).fill().map(() =>
            request(app).get('/api/health')
        );

        const responses = await Promise.all(requests);

        // All should succeed (rate limit is 100 per minute)
        responses.forEach(response => {
            expect(response.status).toBe(200);
        });
    });
});

describe('CORS', () => {
    test('should include CORS headers', async () => {
        const response = await request(app)
            .options('/api/health')
            .set('Origin', 'http://localhost:3000');

        expect(response.headers['access-control-allow-origin']).toBeDefined();
    });
});

describe('Middleware', () => {
    test('should include security headers', async () => {
        const response = await request(app).get('/api/health');

        // Helmet should add security headers
        expect(response.headers['x-content-type-options']).toBe('nosniff');
        expect(response.headers['x-frame-options']).toBe('SAMEORIGIN');
    });
});
