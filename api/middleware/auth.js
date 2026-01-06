const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-change-in-production';

function authenticate(handler) {
    return async (req, res) => {
        try {
            const authHeader = req.headers.authorization;
            
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return res.status(401).json({
                    success: false,
                    error: 'No token provided'
                });
            }

            const token = authHeader.substring(7);
            
            try {
                const decoded = jwt.verify(token, JWT_SECRET);
                req.user = decoded;
                return await handler(req, res);
            } catch (err) {
                return res.status(401).json({
                    success: false,
                    error: 'Invalid or expired token'
                });
            }
        } catch (error) {
            console.error('Auth middleware error:', error);
            return res.status(500).json({
                success: false,
                error: 'Authentication failed'
            });
        }
    };
}

function requireAdmin(handler) {
    return authenticate(async (req, res) => {
        if (!req.user.isAdmin) {
            return res.status(403).json({
                success: false,
                error: 'Admin access required'
            });
        }
        return await handler(req, res);
    });
}

module.exports = { authenticate, requireAdmin, JWT_SECRET };
