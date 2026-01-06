const express = require('express');
const router = express.Router();
const database = require('../database');
const authRoutes = require('./authRoutes');
const { adminLimiter } = require('../middleware/rateLimiter');

const authenticateToken = authRoutes.authenticateToken;

// Admin authentication middleware
const requireAdmin = async (req, res, next) => {
    try {
        // Check if user is admin (you can modify this logic as needed)
        const user = await database.getUserById(req.user.userId);
        if (!user || !user.is_admin) {
            return res.status(403).json({
                success: false,
                error: 'Admin access required'
            });
        }
        next();
    } catch (error) {
        console.error('Admin check error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to verify admin status'
        });
    }
};

// Get all users with statistics
router.get('/admin/users', adminLimiter, authenticateToken, requireAdmin, async (req, res) => {
    try {
        const users = await database.getAllUsersWithStats();
        res.json({
            success: true,
            users
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch users'
        });
    }
});

// Get platform statistics
router.get('/admin/stats', adminLimiter, authenticateToken, requireAdmin, async (req, res) => {
    try {
        const stats = await database.getPlatformStats();
        res.json({
            success: true,
            stats
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch statistics'
        });
    }
});

// Get detailed user information
router.get('/admin/users/:userId', adminLimiter, authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { userId } = req.params;
        const userDetails = await database.getUserDetails(parseInt(userId));
        
        if (!userDetails.user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }
        
        res.json({
            success: true,
            userDetails
        });
    } catch (error) {
        console.error('Get user details error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch user details'
        });
    }
});

// Generate password reset token (admin can reset any user's password)
router.post('/admin/users/:userId/reset-password', adminLimiter, authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await database.getUserById(parseInt(userId));
        
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }
        
        // Generate password reset token
        const resetToken = await database.createPasswordResetToken(parseInt(userId));

        // TODO: Implement email sending functionality
        // In production, send an email to user.email with the resetToken
        // Example: await sendPasswordResetEmail(user.email, resetToken);

        // SECURITY: Never return tokens in API responses
        // For development/debugging, token is logged to server console only
        console.log(`🔐 Password reset token generated for ${user.email}: ${resetToken}`);
        console.log('⚠️  WARNING: In production, this should be sent via email, not logged!');

        res.json({
            success: true,
            message: `Password reset instructions have been sent to ${user.email}`,
            note: 'Email functionality not yet implemented - check server logs for development token'
        });
    } catch (error) {
        console.error('Password reset error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate password reset token'
        });
    }
});

// Delete user account (admin only)
router.delete('/admin/users/:userId', adminLimiter, authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Prevent admin from deleting themselves
        if (parseInt(userId) === req.user.userId) {
            return res.status(400).json({
                success: false,
                error: 'Cannot delete your own account'
            });
        }
        
        await database.deleteUserAccount(parseInt(userId));
        
        res.json({
            success: true,
            message: 'User account deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete user account'
        });
    }
});

// Toggle user admin status
router.put('/admin/users/:userId/admin-status', adminLimiter, authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { userId } = req.params;
        const { isAdmin } = req.body;
        
        // Prevent admin from removing their own admin status
        if (parseInt(userId) === req.user.userId && !isAdmin) {
            return res.status(400).json({
                success: false,
                error: 'Cannot remove your own admin status'
            });
        }
        
        await database.updateUserAdminStatus(parseInt(userId), isAdmin);
        
        res.json({
            success: true,
            message: `User ${isAdmin ? 'granted' : 'removed'} admin access`
        });
    } catch (error) {
        console.error('Update admin status error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update admin status'
        });
    }
});

module.exports = router;