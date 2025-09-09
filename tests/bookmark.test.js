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
  // Clean up bookmarks collection before each test via Mongoose
  await mongoose.connection.models.Bookmark?.deleteMany({});
});

describe('Bookmarks', () => {
  describe('POST /api/bookmarks', () => {
    test('should create a bookmark successfully', async () => {
      const bookmarkData = {
        url: 'https://example.com',
        title: 'Example Site',
        description: 'A test bookmark',
        tags: ['test', 'example'],
        isFavorite: false,
      };

      const response = await request(app)
        .post('/api/bookmarks')
        .set('Authorization', `Bearer ${token}`)
        .send(bookmarkData);

      expect(response.status).toBe(201);
      expect(response.body.url).toBe(bookmarkData.url);
      expect(response.body.title).toBe(bookmarkData.title);
      expect(response.body.description).toBe(bookmarkData.description);
      expect(response.body.tags).toEqual(bookmarkData.tags);
      expect(response.body.isFavorite).toBe(bookmarkData.isFavorite);
      expect(response.body.userId).toBe(userId);
      expect(response.body.meta).toBeDefined();
    });

    test('should fail with invalid URL', async () => {
      const bookmarkData = {
        url: 'not-a-url',
        title: 'Invalid URL',
      };

      const response = await request(app)
        .post('/api/bookmarks')
        .set('Authorization', `Bearer ${token}`)
        .send(bookmarkData);

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    test('should fail without authentication', async () => {
      const bookmarkData = {
        url: 'https://example.com',
        title: 'Test',
      };

      const response = await request(app)
        .post('/api/bookmarks')
        .send(bookmarkData);

      expect(response.status).toBe(401);
    });

    test('should create bookmark with minimal data', async () => {
      const bookmarkData = {
        url: 'https://minimal.com',
      };

      const response = await request(app)
        .post('/api/bookmarks')
        .set('Authorization', `Bearer ${token}`)
        .send(bookmarkData);

      expect(response.status).toBe(201);
      expect(response.body.url).toBe(bookmarkData.url);
    });
  });

  describe('GET /api/bookmarks', () => {
    beforeEach(async () => {
      // Create test bookmarks
      const bookmarks = [
        {
          url: 'https://example1.com',
          title: 'Example 1',
          tags: ['test'],
          isFavorite: true,
        },
        {
          url: 'https://example2.com',
          title: 'Example 2',
          tags: ['test', 'demo'],
          isFavorite: false,
        },
        {
          url: 'https://example3.com',
          title: 'Example 3',
          tags: ['demo'],
          isFavorite: false,
        },
      ];

      for (const bookmark of bookmarks) {
        await request(app)
          .post('/api/bookmarks')
          .set('Authorization', `Bearer ${token}`)
          .send(bookmark);
      }
    });

    test('should list all bookmarks', async () => {
      const response = await request(app)
        .get('/api/bookmarks')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(3);
      expect(response.body.total).toBe(3);
      expect(response.body.page).toBe(1);
      expect(response.body.pages).toBe(1);
    });

    test('should filter by tag', async () => {
      const response = await request(app)
        .get('/api/bookmarks?tag=test')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(2);
    });

    test('should filter by favorite', async () => {
      const response = await request(app)
        .get('/api/bookmarks?favorite=true')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].isFavorite).toBe(true);
    });

    test('should search by query', async () => {
      const response = await request(app)
        .get('/api/bookmarks?q=Example 1')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].title).toBe('Example 1');
    });

    test('should paginate results', async () => {
      const response = await request(app)
        .get('/api/bookmarks?limit=2&page=1')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(2);
      expect(response.body.page).toBe(1);
    });

    test('should fail without authentication', async () => {
      const response = await request(app).get('/api/bookmarks');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/bookmarks/search', () => {
    beforeEach(async () => {
      const bookmarks = [
        {
          url: 'https://javascript.com',
          title: 'JavaScript Guide',
          description: 'Learn JavaScript',
          tags: ['programming', 'js'],
        },
        {
          url: 'https://python.com',
          title: 'Python Tutorial',
          description: 'Learn Python programming',
          tags: ['programming', 'python'],
        },
      ];

      for (const bookmark of bookmarks) {
        await request(app)
          .post('/api/bookmarks')
          .set('Authorization', `Bearer ${token}`)
          .send(bookmark);
      }
    });

    test('should search by title', async () => {
      const response = await request(app)
        .get('/api/bookmarks/search?q=JavaScript')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].title).toContain('JavaScript');
    });

    test('should search by description', async () => {
      const response = await request(app)
        .get('/api/bookmarks/search?q=programming')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(2);
    });

    test('should search by tags', async () => {
      const response = await request(app)
        .get('/api/bookmarks/search?q=python')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(1);
    });

    test('should return empty array for no matches', async () => {
      const response = await request(app)
        .get('/api/bookmarks/search?q=nonexistent')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(0);
    });

    test('should return empty array for empty query', async () => {
      const response = await request(app)
        .get('/api/bookmarks/search')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(0);
    });
  });

  describe('GET /api/bookmarks/:id', () => {
    let bookmarkId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/bookmarks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          url: 'https://example.com',
          title: 'Test Bookmark',
        });
      bookmarkId = response.body._id;
    });

    test('should get bookmark by id', async () => {
      const response = await request(app)
        .get(`/api/bookmarks/${bookmarkId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body._id).toBe(bookmarkId);
      expect(response.body.title).toBe('Test Bookmark');
    });

    test('should fail with invalid id', async () => {
      const response = await request(app)
        .get('/api/bookmarks/invalid-id')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    test('should fail with non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/bookmarks/${fakeId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Not found');
    });
  });

  describe('PUT /api/bookmarks/:id', () => {
    let bookmarkId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/bookmarks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          url: 'https://example.com',
          title: 'Original Title',
        });
      bookmarkId = response.body._id;
    });

    test('should update bookmark successfully', async () => {
      const updateData = {
        title: 'Updated Title',
        description: 'Updated description',
        tags: ['updated'],
        isFavorite: true,
      };

      const response = await request(app)
        .put(`/api/bookmarks/${bookmarkId}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.title).toBe(updateData.title);
      expect(response.body.description).toBe(updateData.description);
      expect(response.body.tags).toEqual(updateData.tags);
      expect(response.body.isFavorite).toBe(updateData.isFavorite);
    });

    test('should fail with invalid URL', async () => {
      const updateData = {
        url: 'not-a-url',
      };

      const response = await request(app)
        .put(`/api/bookmarks/${bookmarkId}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    test('should fail with non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .put(`/api/bookmarks/${fakeId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Not found');
    });
  });

  describe('DELETE /api/bookmarks/:id', () => {
    let bookmarkId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/bookmarks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          url: 'https://example.com',
          title: 'To Delete',
        });
      bookmarkId = response.body._id;
    });

    test('should delete bookmark successfully', async () => {
      const response = await request(app)
        .delete(`/api/bookmarks/${bookmarkId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(204);

      // Verify bookmark is deleted
      const getResponse = await request(app)
        .get(`/api/bookmarks/${bookmarkId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(getResponse.status).toBe(404);
    });

    test('should fail with non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .delete(`/api/bookmarks/${fakeId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Not found');
    });
  });
});