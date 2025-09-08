export const notFound = (req, res, next) => {
    res.status(404);
    next(new Error(`Not Found - ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
    const isProd = process.env.NODE_ENV === 'production';
    res.status(statusCode).json({
        message: err.message,
        stack: isProd ? undefined : err.stack,
    });
};


