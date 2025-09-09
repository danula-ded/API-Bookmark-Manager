process.env.JWT_SECRET = 'test_secret';
process.env.JWT_EXPIRES_IN = '7d';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bookmark_api_test';
process.env.PORT = '0';
process.env.NODE_ENV = 'test';
