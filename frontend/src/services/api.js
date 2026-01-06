const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class APIService {
    async request(endpoint, options = {}) {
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
            console.log(`Making API request to: ${url}`, config);
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error(`HTTP error ${response.status}:`, errorText);
                
                let errorData;
                try {
                    errorData = JSON.parse(errorText);
                } catch {
                    // If it's HTML (like a 404 page), provide a better error message
                    if (errorText.includes('<!DOCTYPE') || errorText.includes('<html')) {
                        errorData = { 
                            error: `Server returned HTML instead of JSON. This usually means the endpoint doesn't exist or the server isn't running properly.` 
                        };
                    } else {
                        errorData = { error: errorText };
                    }
                }
                
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            const responseText = await response.text();
            console.log(`Raw response from ${endpoint}:`, responseText);
            
            try {
                const data = JSON.parse(responseText);
                console.log(`Parsed JSON from ${endpoint}:`, data);
                return data;
            } catch (parseError) {
                console.error('JSON parse error:', parseError);
                console.error('Response text:', responseText);
                
                if (responseText.includes('<!DOCTYPE') || responseText.includes('<html')) {
                    throw new Error(`Server returned HTML instead of JSON. Check if the backend is running and the endpoint exists.`);
                }
                throw new Error(`Invalid JSON response: ${parseError.message}`);
            }
        } catch (error) {
            console.error(`API request failed: ${endpoint}`, error);
            throw error;
        }
    }

    async generateStory(formData) {
        const requestData = {
            theme: formData.theme,
            age: formData.age,
            length: formData.length,
            tone: formData.tone,
            characterId: formData.selectedCharacter?.id || null
        };
        
        return this.request('/generate-story', {
            method: 'POST',
            body: JSON.stringify(requestData),
        });
    }

    async saveStory(storyData) {
        return this.request('/save-story', {
            method: 'POST',
            body: JSON.stringify(storyData),
        });
    }

    async getStories() {
        return this.request('/my-stories');
    }

    async deleteStory(id) {
        return this.request(`/delete-story/${id}`, {
            method: 'DELETE',
        });
    }

    async healthCheck() {
        return this.request('/health');
    }
}

export const storyAPI = new APIService();