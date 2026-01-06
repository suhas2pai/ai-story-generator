const { OpenAI } = require('openai');
const database = require('../database');

class StoryService {
    constructor() {
        this.openai = new OpenAI({ 
            apiKey: process.env.OPENAI_API_KEY 
        });
    }

    validateStoryRequest(theme, age, length, tone) {
        const errors = [];
        
        if (!theme || theme.trim().length === 0) {
            errors.push('Theme is required');
        }
        
        if (!age || !['2-4', '4-7', '8-12'].includes(age)) {
            errors.push('Age must be one of: 2-4, 4-7, 8-12');
        }
        
        if (!['short', 'medium', 'long'].includes(length)) {
            errors.push('Length must be short, medium, or long');
        }
        
        if (!['Whimsical', 'Funny', 'Educational', 'Calming', 'Spooky'].includes(tone)) {
            errors.push('Invalid tone selected');
        }
        
        return errors;
    }

    async createSystemPrompt(theme, age, length, tone, characterId = null) {
        const wordCount = {
            'short': '200',
            'medium': '500', 
            'long': '800'
        };

        let characterInfo = '';
        if (characterId) {
            try {
                const character = await database.getCharacter(characterId);
                if (character) {
                    characterInfo = `

MAIN CHARACTER: Use "${character.name}" as the main character with these traits:
- Description: ${character.description}
- Personality: ${character.personality || 'Friendly and adventurous'}
- Appearance: ${character.appearance || 'As described above'}
- Special Abilities: ${character.special_abilities || 'None specified'}
- Favorite Things: ${character.favorite_things || 'Adventures and making friends'}

Make sure ${character.name} is central to the story and their unique traits shine through.`;
                }
            } catch (error) {
                console.error('Error fetching character:', error);
            }
        }

        return `You are a professional children's book author.
Write a ${tone} story for children ages ${age}. 
Theme: "${theme}". 
Length: approximately ${wordCount[length]} words.${characterInfo}

AGE-SPECIFIC GUIDELINES:
- Ages 2-4: Use simple vocabulary, repetitive phrases, basic concepts, and lots of sounds/actions
- Ages 4-7: Include beginning reading vocabulary, simple moral lessons, and interactive elements
- Ages 8-12: Use more complex vocabulary, deeper character development, and age-appropriate challenges

TONE GUIDELINES:
- If Funny: Include silly sounds and physical comedy.
- If Educational: Incorporate 2-3 interesting facts about the theme.
- If Calming: Use slow pacing and soft descriptions for sleep.
- If Spooky: Keep it "Scooby-Doo" safe—mysterious but never truly scary.

SAFETY: Strictly no violence or frightening themes.

Include a single line of learning or moral at the end of the story.`;
    }

    async generateStory(theme, age, length, tone, characterId = null) {
        const validationErrors = this.validateStoryRequest(theme, age, length, tone);
        if (validationErrors.length > 0) {
            throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
        }

        const systemPrompt = await this.createSystemPrompt(theme, age, length, tone, characterId);

        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [{ role: "system", content: systemPrompt }],
                max_tokens: 1000,
                temperature: 0.8
            });

            return response.choices[0].message.content;
        } catch (error) {
            console.error('OpenAI API Error:', error);
            throw new Error('Failed to generate story. Please try again.');
        }
    }
}

module.exports = new StoryService();