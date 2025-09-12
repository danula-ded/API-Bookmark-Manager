import swaggerJSDoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Bookmark Manager API',
      version: '1.0.0',
      description: 'REST API for bookmarks with metadata parsing and URL shortener.',
    },
    servers: [{ url: 'http://localhost:4000' }],
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Invalid credentials' },
            stack: { type: 'string' },
          },
        },
        ValidationErrorItem: {
          type: 'object',
          properties: {
            type: { type: 'string' },
            value: {},
            msg: { type: 'string' },
            path: { type: 'string' },
            location: { type: 'string' },
          },
        },
        ValidationErrorResponse: {
          type: 'object',
          properties: {
            errors: { type: 'array', items: { $ref: '#/components/schemas/ValidationErrorItem' } },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665fb9a4c7b0e01cbd6f0f20' },
            email: { type: 'string', example: 'user@example.com' },
            name: { type: 'string', example: 'User Name' },
            avatar: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        AuthTokenResponse: {
          type: 'object',
          properties: {
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            user: { $ref: '#/components/schemas/User' },
          },
        },
        Meta: {
          type: 'object',
          properties: {
            ogTitle: { type: 'string' },
            ogDescription: { type: 'string' },
            ogImage: { type: 'string' },
          },
        },
        Bookmark: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            url: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            userId: { type: 'string' },
            isFavorite: { type: 'boolean' },
            meta: { $ref: '#/components/schemas/Meta' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        BookmarkCreateRequest: {
          type: 'object',
          required: ['url'],
          properties: {
            url: { type: 'string', example: 'https://example.com' },
            title: { type: 'string' },
            description: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            isFavorite: { type: 'boolean' },
          },
        },
        BookmarkUpdateRequest: {
          type: 'object',
          properties: {
            url: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            isFavorite: { type: 'boolean' },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            items: { type: 'array', items: { $ref: '#/components/schemas/Bookmark' } },
            total: { type: 'number' },
            page: { type: 'number' },
            pages: { type: 'number' },
          },
        },
        TagCount: {
          type: 'object',
          properties: {
            tag: { type: 'string' },
            count: { type: 'number' },
          },
        },
        ShortLink: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            shortCode: { type: 'string', example: 'abc123X' },
            originalUrl: { type: 'string' },
            bookmarkId: { type: 'string', nullable: true },
            userId: { type: 'string' },
            clicks: { type: 'number' },
            clickHistory: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  timestamp: { type: 'string', format: 'date-time' },
                  ipAddress: { type: 'string' },
                  userAgent: { type: 'string' },
                },
              },
            },
            expiresAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        ShortenCreateRequest: {
          type: 'object',
          required: ['url'],
          properties: {
            url: { type: 'string', example: 'https://example.com' },
            expiresAt: { type: 'string', format: 'date-time' },
            bookmarkId: { type: 'string' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', example: 'user@example.com' },
            password: { type: 'string', example: 'password123' },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string' },
            password: { type: 'string', minLength: 6 },
            name: { type: 'string' },
          },
        },
      },
      responses: {
        UnauthorizedError: {
          description: 'Unauthorized',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        NotFoundError: {
          description: 'Not Found',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        ValidationError: {
          description: 'Bad Request - validation error',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;
