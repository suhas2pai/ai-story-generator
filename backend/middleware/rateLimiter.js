const rateLimit = require('express-rate-limit');

// Auth rate limiter - 5 attempts per 15 minutes (prevent brute force)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        error: 'Too many login attempts, please try again after 15 minutes.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Story generation limiter - 10 stories per hour (expensive OpenAI calls)
const storyLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    message: {
        success: false,
        error: 'Story generation limit reached. Please try again in an hour.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Admin operations limiter - 20 requests per 15 minutes
const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
        success: false,
        error: 'Too many admin requests, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = {
    authLimiter,
    storyLimiter,
    adminLimiter
};
