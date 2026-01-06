const express = require('express');
const router = express.Router();
const database = require('../database');
const authRoutes = require('./authRoutes');

const authenticateToken = authRoutes.authenticateToken;

// Debug middleware to log all character route requests
router.use((req, res, next) => {
    if (req.path.startsWith('/characters')) {
        console.log(`🎭 Character Route: ${req.method} ${req.path} - Body:`, req.body);
    }
    next();
});

// Get all characters (this must come BEFORE the /characters/:id route)
router.get('/characters', authenticateToken, async (req, res) => {
    try {
        console.log('GET /characters - Fetching all characters');
        const characters = await database.getCharactersByUserId(req.user.userId);
        console.log('Characters retrieved:', characters.length);
        res.json({ 
            success: true,
            characters 
        });
    } catch (error) {
        console.error('Get characters error:', error);
        res.status(500).json({ 
            success: false,
            error: `Failed to retrieve characters: ${error.message}` 
        });
    }
});

// Test endpoint for character functionality
router.get('/characters/health', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Character endpoints are working!',
        timestamp: new Date().toISOString()
    });
});

// Create a new character
router.post('/characters', authenticateToken, async (req, res) => {
    try {
        console.log('POST /characters - Request body:', req.body);
        const { name, description, personality, appearance, specialAbilities, favoriteThings } = req.body;
        
        if (!name || !description) {
            console.log('Validation failed - missing name or description');
            return res.status(400).json({ 
                success: false,
                error: 'Name and description are required' 
            });
        }
        
        const result = await database.saveCharacter(
            name.trim(),
            description.trim(),
            personality?.trim() || '',
            appearance?.trim() || '',
            specialAbilities?.trim() || '',
            favoriteThings?.trim() || '',
            req.user.userId
        );
        
        console.log('Character created successfully:', result);
        res.json({ 
            success: true,
            message: `${name} has been created! 🎭` 
        });
    } catch (error) {
        console.error('Create character error:', error);
        res.status(500).json({ 
            success: false,
            error: `Failed to create character: ${error.message}` 
        });
    }
});

// Get a specific character
router.get('/characters/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                error: 'Invalid character ID'
            });
        }

        const character = await database.getCharacter(parseInt(id));

        if (!character) {
            return res.status(404).json({
                success: false,
                error: 'Character not found'
            });
        }

        // Authorization: Verify the character belongs to the requesting user
        if (character.user_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                error: 'Access denied: You do not have permission to view this character'
            });
        }

        res.json({
            success: true,
            character
        });
    } catch (error) {
        console.error('Get character error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve character'
        });
    }
});

// Update a character
router.put('/characters/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, personality, appearance, specialAbilities, favoriteThings } = req.body;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                error: 'Invalid character ID'
            });
        }

        if (!name || !description) {
            return res.status(400).json({
                success: false,
                error: 'Name and description are required'
            });
        }

        // Authorization: Check if character exists and belongs to user
        const character = await database.getCharacter(parseInt(id));

        if (!character) {
            return res.status(404).json({
                success: false,
                error: 'Character not found'
            });
        }

        if (character.user_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                error: 'Access denied: You do not have permission to update this character'
            });
        }

        await database.updateCharacter(
            parseInt(id),
            name.trim(),
            description.trim(),
            personality?.trim() || '',
            appearance?.trim() || '',
            specialAbilities?.trim() || '',
            favoriteThings?.trim() || ''
        );

        res.json({
            success: true,
            message: `${name} has been updated! ✨`
        });
    } catch (error) {
        console.error('Update character error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update character'
        });
    }
});

// Delete a character
router.delete('/characters/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                error: 'Invalid character ID'
            });
        }

        // Authorization: Check if character exists and belongs to user
        const character = await database.getCharacter(parseInt(id));

        if (!character) {
            return res.status(404).json({
                success: false,
                error: 'Character not found'
            });
        }

        if (character.user_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                error: 'Access denied: You do not have permission to delete this character'
            });
        }

        await database.deleteCharacter(parseInt(id));

        res.json({
            success: true,
            message: "Character removed from your collection. 🗑️"
        });
    } catch (error) {
        console.error('Delete character error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete character'
        });
    }
});

module.exports = router;