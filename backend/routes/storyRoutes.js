const express = require('express');
const router = express.Router();
const storyService = require('../services/storyService');
const database = require('../database');
const authRoutes = require('./authRoutes');
const { storyLimiter } = require('../middleware/rateLimiter');

const authenticateToken = authRoutes.authenticateToken;

router.post('/generate-story', storyLimiter, async (req, res) => {
    try {
        const { theme, age, length, tone, characterId } = req.body;
        
        const story = await storyService.generateStory(theme, age, length, tone, characterId);
        
        res.json({ 
            success: true,
            story 
        });
    } catch (error) {
        console.error('Generate story error:', error);
        
        if (error.message.includes('Validation failed')) {
            return res.status(400).json({ 
                success: false,
                error: error.message 
            });
        }
        
        res.status(500).json({ 
            success: false,
            error: "The magic wand broke. Try again!" 
        });
    }
});

router.post('/save-story', authenticateToken, async (req, res) => {
    try {
        const { title, theme, age, content, characterId } = req.body;
        
        if (!title || !theme || !age || !content) {
            return res.status(400).json({ 
                success: false,
                error: 'Missing required fields' 
            });
        }
        
        await database.saveStory(title, theme, parseInt(age), content, characterId || null, req.user.userId);
        
        res.json({ 
            success: true,
            message: "Story saved! ❤️" 
        });
    } catch (error) {
        console.error('Save story error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to save story' 
        });
    }
});

router.get('/my-stories', authenticateToken, async (req, res) => {
    try {
        const stories = await database.getStoriesByUserId(req.user.userId);
        res.json({ 
            success: true,
            stories 
        });
    } catch (error) {
        console.error('Get stories error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to retrieve stories' 
        });
    }
});

router.delete('/delete-story/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ 
                success: false,
                error: 'Invalid story ID' 
            });
        }
        
        await database.deleteUserStory(parseInt(id), req.user.userId);
        
        res.json({ 
            success: true,
            message: "Story removed from your library. 🗑️" 
        });
    } catch (error) {
        console.error('Delete story error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to delete story' 
        });
    }
});

module.exports = router;