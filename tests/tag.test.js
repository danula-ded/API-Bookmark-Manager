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
    // Clean up via Mongoose model if present
    await mongoose.connection.models.Bookmark?.deleteMany({});
});

describe('Tags', () => {
    describe('GET /api/tags', () => {
        beforeEach(async () => {
            // Create test bookmarks with different tags
            const bookmarks = [
                {
                    url: 'https://example1.com',
                    title: 'Bookmark 1',
                    tags: ['javascript', 'programming'],
                },
                {
                    url: 'https://example2.com',
                    title: 'Bookmark 2',
                    tags: ['javascript', 'tutorial'],
                },
                {
                    url: 'https://example3.com',
                    title: 'Bookmark 3',
                    tags: ['programming', 'tutorial'],
                },
                {
                    url: 'https://example4.com',
                    title: 'Bookmark 4',
                    tags: ['javascript'],
                },
            ];

            for (const bookmark of bookmarks) {
                await request(app)
                    .post('/api/bookmarks')
                    .set('Authorization', `Bearer ${token}`)
                    .send(bookmark);
            }
        });

        test('should list tags with counts', async () => {
            const response = await request(app)
                .get('/api/tags')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.tags).toBeDefined();
            expect(Array.isArray(response.body.tags)).toBe(true);

            // Check that tags are sorted by count (descending)
            const tags = response.body.tags;
            expect(tags.length).toBeGreaterThan(0);

            // Find specific tags and verify counts
            const javascriptTag = tags.find(tag => tag.tag === 'javascript');
            const programmingTag = tags.find(tag => tag.tag === 'programming');
            const tutorialTag = tags.find(tag => tag.tag === 'tutorial');

            expect(javascriptTag).toBeDefined();
            expect(javascriptTag.count).toBe(3); // appears in 3 bookmarks

            expect(programmingTag).toBeDefined();
            expect(programmingTag.count).toBe(2); // appears in 2 bookmarks

            expect(tutorialTag).toBeDefined();
            expect(tutorialTag.count).toBe(2); // appears in 2 bookmarks

            // Verify sorting (javascript should be first as it has highest count)
            expect(tags[0].tag).toBe('javascript');
            expect(tags[0].count).toBe(3);
        });

        test('should return empty array when no bookmarks exist', async () => {
            // Clean up all bookmarks
            await mongoose.connection.models.Bookmark?.deleteMany({});

            const response = await request(app)
                .get('/api/tags')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.tags).toEqual([]);
        });

        test('should fail without authentication', async () => {
            const response = await request(app).get('/api/tags');

            expect(response.status).toBe(401);
        });

        test('should only show tags for current user', async () => {
            // Create another user
            const anotherUserResponse = await request(app)
                .post('/api/auth/register')
                .send({
                    email: `another${Date.now()}@example.com`,
                    password: 'password123',
                    name: 'Another User',
                });

            const anotherToken = anotherUserResponse.body.token;

            // Create bookmark for another user with different tags
            await request(app)
                .post('/api/bookmarks')
                .set('Authorization', `Bearer ${anotherToken}`)
                .send({
                    url: 'https://another.com',
                    title: 'Another Bookmark',
                    tags: ['another-tag'],
                });

            // Get tags for original user
            const response = await request(app)
                .get('/api/tags')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);

            // Should not include tags from another user
            const anotherTag = response.body.tags.find(tag => tag.tag === 'another-tag');
            expect(anotherTag).toBeUndefined();

            // Should still include original user's tags
            const javascriptTag = response.body.tags.find(tag => tag.tag === 'javascript');
            expect(javascriptTag).toBeDefined();
        });
    });
});
