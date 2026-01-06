import { useState, useEffect } from 'react';
import { storyAPI } from '../services/api';

export const useStories = () => {
    const [library, setLibrary] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchLibrary = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await storyAPI.getStories();
            
            // Handle both old and new response formats
            const stories = response.stories || response || [];
            setLibrary(Array.isArray(stories) ? stories : []);
        } catch (err) {
            console.error('Could not load library:', err);
            setError('Failed to load your story library');
        } finally {
            setLoading(false);
        }
    };

    const saveStory = async (storyData) => {
        try {
            console.log('Saving story with data:', storyData);
            
            // Include character ID if provided
            const saveData = {
                ...storyData,
                characterId: storyData.characterId || null
            };
            
            const response = await storyAPI.saveStory(saveData);
            console.log('Save story response:', response);
            
            // Handle both old format (direct message) and new format (with success field)
            if (response.success === true || response.message) {
                await fetchLibrary();
                return { 
                    success: true, 
                    message: response.message || 'Story saved successfully!' 
                };
            } else if (response.success === false) {
                throw new Error(response.error || 'Failed to save story');
            } else {
                // Fallback for old API format
                return { success: true, message: 'Story saved!' };
            }
        } catch (err) {
            console.error('Save story error:', err);
            return { 
                success: false, 
                error: err.message || 'Failed to save story' 
            };
        }
    };

    const deleteStory = async (id) => {
        try {
            console.log('Deleting story with ID:', id);
            const response = await storyAPI.deleteStory(id);
            console.log('Delete story response:', response);
            
            // Handle both old format (direct message) and new format (with success field)
            if (response.success === true || response.message) {
                await fetchLibrary();
                return { 
                    success: true,
                    message: response.message || 'Story deleted successfully!'
                };
            } else if (response.success === false) {
                throw new Error(response.error || 'Failed to delete story');
            } else {
                // Fallback for old API format
                await fetchLibrary();
                return { success: true, message: 'Story deleted!' };
            }
        } catch (err) {
            console.error('Delete story error:', err);
            return { 
                success: false, 
                error: err.message || 'Failed to delete story' 
            };
        }
    };

    useEffect(() => {
        // Only fetch stories if user is authenticated
        const token = localStorage.getItem('auth_token');
        if (token) {
            fetchLibrary();
        }
    }, []);

    return {
        library,
        loading,
        error,
        saveStory,
        deleteStory,
        refetchLibrary: fetchLibrary
    };
};