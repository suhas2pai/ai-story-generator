const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const database = require('../database');
const { authLimiter } = require('../middleware/rateLimiter');

// Require JWT_SECRET to be set - fail if missing
if (!process.env.JWT_SECRET) {
    console.error('❌ FATAL: JWT_SECRET environment variable is not set!');
    console.error('Please set JWT_SECRET in your .env file before starting the server.');
    process.exit(1);
}

const JWT_SECRET = process.env.JWT_SECRET;

// Register new user
router.post('/auth/register', authLimiter, async (req, res) => {
    try {
        const { email, password, name } = req.body;
        
        // Validation
        if (!email || !password) {
            return res.status(400).json({ 
                success: false,
                error: 'Email and password are required' 
            });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ 
                success: false,
                error: 'Password must be at least 6 characters long' 
            });
        }
        
        // Check if user already exists
        const existingUser = await database.getUserByEmail(email.toLowerCase());
        if (existingUser) {
            return res.status(400).json({ 
                success: false,
                error: 'An account with this email already exists' 
            });
        }
        
        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
        
        // Create user
        const result = await database.createUser(email.toLowerCase(), passwordHash, name);
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: result.lastID, email: email.toLowerCase() }, 
            JWT_SECRET, 
            { expiresIn: '7d' }
        );
        
        res.json({ 
            success: true,
            message: 'Account created successfully! 🎉',
            token,
            user: {
                id: result.lastID,
                email: email.toLowerCase(),
                name: name || null
            }
        });
        
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ 
            success: false,
            error: error.message || 'Failed to create account' 
        });
    }
});

// Login user
router.post('/auth/login', authLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ 
                success: false,
                error: 'Email and password are required' 
            });
        }
        
        // Get user from database
        const user = await database.getUserByEmail(email.toLowerCase());
        if (!user) {
            return res.status(401).json({ 
                success: false,
                error: 'Invalid email or password' 
            });
        }
        
        // Check password
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            return res.status(401).json({ 
                success: false,
                error: 'Invalid email or password' 
            });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email }, 
            JWT_SECRET, 
            { expiresIn: '7d' }
        );
        
        res.json({ 
            success: true,
            message: 'Welcome back! 👋',
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to login' 
        });
    }
});

// Get current user info (protected route)
router.get('/auth/me', authenticateToken, async (req, res) => {
    try {
        const user = await database.getUserById(req.user.userId);
        if (!user) {
            return res.status(404).json({ 
                success: false,
                error: 'User not found' 
            });
        }
        
        res.json({ 
            success: true,
            user: {
                id: user.id,
                email: user.email,
                name: user.name
            }
        });
        
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to get user information' 
        });
    }
});

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
        return res.status(401).json({ 
            success: false,
            error: 'Access token required' 
        });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ 
                success: false,
                error: 'Invalid or expired token' 
            });
        }
        
        req.user = user;
        next();
    });
}

// Export the middleware for use in other routes
router.authenticateToken = authenticateToken;

module.exports = router;