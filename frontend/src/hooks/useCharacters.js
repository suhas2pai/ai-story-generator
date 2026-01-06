import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const useCharacters = () => {
    const [characters, setCharacters] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const apiRequest = async (endpoint, options = {}) => {
        const url = `${API_BASE_URL}${endpoint}`;
        const token = localStorage.getItem('auth_token');
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
            ...options,
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error(`API request failed: ${endpoint}`, error);
            throw error;
        }
    };

    const fetchCharacters = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Test basic connectivity first
            console.log('Testing API connectivity...');
            try {
                const healthResponse = await apiRequest('/health');
                console.log('Health check passed:', healthResponse);
            } catch (healthError) {
                console.error('Health check failed:', healthError);
                throw new Error(`Backend server not responding: ${healthError.message}`);
            }
            
            console.log('Fetching characters from API...');
            const response = await apiRequest('/characters');
            console.log('Characters API response:', response);
            
            if (response.success && Array.isArray(response.characters)) {
                setCharacters(response.characters);
                console.log('Characters loaded successfully:', response.characters.length);
            } else {
                // Handle legacy format or empty response
                const characterData = response.characters || response || [];
                setCharacters(Array.isArray(characterData) ? characterData : []);
                console.log('Characters loaded (legacy format):', characterData);
            }
        } catch (err) {
            console.error('Could not load characters:', err);
            setError(`Failed to load your characters: ${err.message}`);
        } finally {
            setLoading(false);
        }
    }, []);

    const createCharacter = async (characterData) => {
        try {
            console.log('Creating character with data:', characterData);
            const response = await apiRequest('/characters', {
                method: 'POST',
                body: JSON.stringify(characterData),
            });
            console.log('Create character response:', response);
            
            if (response.success) {
                await fetchCharacters();
                return { success: true, message: response.message };
            } else {
                throw new Error(response.error || 'Unknown error creating character');
            }
        } catch (err) {
            console.error('Create character error:', err);
            return { 
                success: false, 
                error: err.message || 'Failed to create character' 
            };
        }
    };

    const updateCharacter = async (id, characterData) => {
        try {
            const response = await apiRequest(`/characters/${id}`, {
                method: 'PUT',
                body: JSON.stringify(characterData),
            });
            
            if (response.success) {
                await fetchCharacters();
                return { success: true, message: response.message };
            } else {
                throw new Error(response.error);
            }
        } catch (err) {
            console.error('Update character error:', err);
            return { 
                success: false, 
                error: err.message || 'Failed to update character' 
            };
        }
    };

    const deleteCharacter = async (id) => {
        try {
            const response = await apiRequest(`/characters/${id}`, {
                method: 'DELETE',
            });
            
            if (response.success) {
                await fetchCharacters();
                return { success: true, message: response.message };
            } else {
                throw new Error(response.error);
            }
        } catch (err) {
            console.error('Delete character error:', err);
            return { 
                success: false, 
                error: err.message || 'Failed to delete character' 
            };
        }
    };

    const getCharacter = async (id) => {
        try {
            const response = await apiRequest(`/characters/${id}`);
            return response.character;
        } catch (err) {
            console.error('Get character error:', err);
            throw err;
        }
    };

    useEffect(() => {
        // Only fetch characters if user is authenticated
        const token = localStorage.getItem('auth_token');
        if (token) {
            fetchCharacters();
        }
    }, [fetchCharacters]);

    return {
        characters,
        loading,
        error,
        createCharacter,
        updateCharacter,
        deleteCharacter,
        getCharacter,
        refetchCharacters: fetchCharacters
    };
};