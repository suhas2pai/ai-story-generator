const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

class DatabaseService {
    constructor() {
        this.db = null;
    }

    async init() {
        if (this.db) return this.db;

        this.db = await open({
            filename: process.env.DATABASE_PATH || './database.db',
            driver: sqlite3.Database
        });

        await this.createTables();
        return this.db;
    }

    async createTables() {
        try {
            // Create users table first
            await this.db.exec(`
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    name TEXT,
                    is_admin BOOLEAN DEFAULT FALSE,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);
            
            // Check if users table needs is_admin column
            const usersTableInfo = await this.db.all("PRAGMA table_info(users)");
            const hasAdminColumn = usersTableInfo.some(col => col.name === 'is_admin');
            
            if (!hasAdminColumn && usersTableInfo.length > 0) {
                console.log('🔄 Adding is_admin column to existing users table...');
                await this.db.exec(`ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT FALSE`);
                console.log('✅ Added is_admin column to users table');
            }
            console.log('✅ Users table created/verified');

            // Create characters table (belongs to users)
            await this.db.exec(`
                CREATE TABLE IF NOT EXISTS characters (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER,
                    name TEXT NOT NULL,
                    description TEXT NOT NULL,
                    personality TEXT,
                    appearance TEXT,
                    special_abilities TEXT,
                    favorite_things TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            `);
            
            // Check if characters table exists and has user_id column
            const charactersTableInfo = await this.db.all("PRAGMA table_info(characters)");
            const hasCharacterUserColumn = charactersTableInfo.some(col => col.name === 'user_id');
            
            if (!hasCharacterUserColumn && charactersTableInfo.length > 0) {
                console.log('🔄 Adding user_id column to existing characters table...');
                await this.db.exec(`ALTER TABLE characters ADD COLUMN user_id INTEGER`);
                console.log('✅ Added user_id column to characters table');
            }
            
            console.log('✅ Characters table created/verified');

            // Check if stories table exists and has user_id/character_id columns
            const storiesTableInfo = await this.db.all("PRAGMA table_info(stories)");
            const hasCharacterColumn = storiesTableInfo.some(col => col.name === 'character_id');
            const hasUserColumn = storiesTableInfo.some(col => col.name === 'user_id');
            
            if (!hasCharacterColumn && storiesTableInfo.length > 0) {
                console.log('🔄 Adding character_id column to existing stories table...');
                await this.db.exec(`ALTER TABLE stories ADD COLUMN character_id INTEGER`);
                console.log('✅ Added character_id column to stories table');
            }
            
            if (!hasUserColumn && storiesTableInfo.length > 0) {
                console.log('🔄 Adding user_id column to existing stories table...');
                await this.db.exec(`ALTER TABLE stories ADD COLUMN user_id INTEGER`);
                console.log('✅ Added user_id column to stories table');
            }

            // Create or ensure stories table exists with all columns
            await this.db.exec(`
                CREATE TABLE IF NOT EXISTS stories (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER,
                    title TEXT NOT NULL,
                    theme TEXT NOT NULL,
                    age INTEGER NOT NULL,
                    content TEXT NOT NULL,
                    character_id INTEGER,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id),
                    FOREIGN KEY (character_id) REFERENCES characters (id)
                )
            `);
            console.log('✅ Stories table created/verified');
            
            // Create password reset tokens table
            await this.db.exec(`
                CREATE TABLE IF NOT EXISTS password_reset_tokens (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    token TEXT UNIQUE NOT NULL,
                    expires_at DATETIME NOT NULL,
                    used BOOLEAN DEFAULT FALSE,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            `);
            console.log('✅ Password reset tokens table created/verified');
            
        } catch (error) {
            console.error('❌ Error creating tables:', error);
            throw error;
        }
    }

    async saveStory(title, theme, age, content, characterId = null, userId = null) {
        if (!this.db) throw new Error('Database not initialized');
        
        const result = await this.db.run(
            'INSERT INTO stories (title, theme, age, content, character_id, user_id) VALUES (?, ?, ?, ?, ?, ?)',
            [title, theme, age, content, characterId, userId]
        );
        return result;
    }

    async getAllStories(userId = null) {
        if (!this.db) throw new Error('Database not initialized');
        
        if (userId) {
            return await this.db.all('SELECT * FROM stories WHERE user_id = ? OR user_id IS NULL ORDER BY created_at DESC', [userId]);
        } else {
            // For backward compatibility, return all stories if no user specified
            return await this.db.all('SELECT * FROM stories ORDER BY created_at DESC');
        }
    }

    async getStoriesByUserId(userId) {
        if (!this.db) throw new Error('Database not initialized');
        return await this.db.all('SELECT * FROM stories WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    }

    async deleteStory(id) {
        if (!this.db) throw new Error('Database not initialized');
        return await this.db.run('DELETE FROM stories WHERE id = ?', id);
    }

    async deleteUserStory(storyId, userId) {
        if (!this.db) throw new Error('Database not initialized');
        return await this.db.run('DELETE FROM stories WHERE id = ? AND user_id = ?', [storyId, userId]);
    }

    // User management methods
    async createUser(email, passwordHash, name = null) {
        if (!this.db) throw new Error('Database not initialized');
        
        try {
            const result = await this.db.run(
                'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
                [email, passwordHash, name]
            );
            return result;
        } catch (error) {
            if (error.message.includes('UNIQUE constraint failed')) {
                throw new Error('Email already exists');
            }
            throw error;
        }
    }

    async getUserByEmail(email) {
        if (!this.db) throw new Error('Database not initialized');
        return await this.db.get('SELECT * FROM users WHERE email = ?', [email]);
    }

    async getUserById(id) {
        if (!this.db) throw new Error('Database not initialized');
        return await this.db.get('SELECT * FROM users WHERE id = ?', [id]);
    }

    // Character management methods
    async saveCharacter(name, description, personality, appearance, specialAbilities, favoriteThings, userId = null) {
        if (!this.db) throw new Error('Database not initialized');
        
        try {
            console.log('Saving character:', { name, description, personality, appearance, specialAbilities, favoriteThings, userId });
            const result = await this.db.run(
                'INSERT INTO characters (name, description, personality, appearance, special_abilities, favorite_things, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [name, description, personality, appearance, specialAbilities, favoriteThings, userId]
            );
            console.log('Character saved with ID:', result.lastID);
            return result;
        } catch (error) {
            console.error('Error saving character:', error);
            throw error;
        }
    }

    async getAllCharacters(userId = null) {
        if (!this.db) throw new Error('Database not initialized');
        
        try {
            console.log('Fetching characters from database for user:', userId);
            let characters;
            if (userId) {
                characters = await this.db.all('SELECT * FROM characters WHERE user_id = ? OR user_id IS NULL ORDER BY created_at DESC', [userId]);
            } else {
                // For backward compatibility
                characters = await this.db.all('SELECT * FROM characters ORDER BY created_at DESC');
            }
            console.log('Found characters:', characters.length);
            return characters;
        } catch (error) {
            console.error('Error fetching characters:', error);
            throw error;
        }
    }

    async getCharactersByUserId(userId) {
        if (!this.db) throw new Error('Database not initialized');
        console.log('Fetching characters for user:', userId);
        const characters = await this.db.all('SELECT * FROM characters WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        console.log('Found characters:', characters.length);
        return characters;
    }

    async getCharacter(id) {
        if (!this.db) throw new Error('Database not initialized');
        return await this.db.get('SELECT * FROM characters WHERE id = ?', id);
    }

    async updateCharacter(id, name, description, personality, appearance, specialAbilities, favoriteThings, userId = null) {
        if (!this.db) throw new Error('Database not initialized');
        
        // Check if user owns this character (or if it's a public character)
        if (userId) {
            const character = await this.db.get('SELECT user_id FROM characters WHERE id = ?', [id]);
            if (character && character.user_id && character.user_id !== userId) {
                throw new Error('Unauthorized: You can only edit your own characters');
            }
        }
        
        const result = await this.db.run(
            'UPDATE characters SET name = ?, description = ?, personality = ?, appearance = ?, special_abilities = ?, favorite_things = ? WHERE id = ?',
            [name, description, personality, appearance, specialAbilities, favoriteThings, id]
        );
        return result;
    }

    async deleteCharacter(id) {
        if (!this.db) throw new Error('Database not initialized');
        return await this.db.run('DELETE FROM characters WHERE id = ?', id);
    }

    // Admin methods
    async getAllUsersWithStats() {
        if (!this.db) throw new Error('Database not initialized');
        
        const users = await this.db.all(`
            SELECT 
                u.id,
                u.email,
                u.name,
                u.is_admin,
                u.created_at,
                COUNT(DISTINCT s.id) as story_count,
                COUNT(DISTINCT c.id) as character_count
            FROM users u
            LEFT JOIN stories s ON u.id = s.user_id
            LEFT JOIN characters c ON u.id = c.user_id
            GROUP BY u.id
            ORDER BY u.created_at DESC
        `);
        
        return users;
    }

    async getPlatformStats() {
        if (!this.db) throw new Error('Database not initialized');
        
        const totalUsers = await this.db.get('SELECT COUNT(*) as count FROM users');
        const totalStories = await this.db.get('SELECT COUNT(*) as count FROM stories');
        const totalCharacters = await this.db.get('SELECT COUNT(*) as count FROM characters');
        const adminUsers = await this.db.get('SELECT COUNT(*) as count FROM users WHERE is_admin = 1');
        
        const recentUsers = await this.db.get(`
            SELECT COUNT(*) as count FROM users 
            WHERE created_at >= datetime('now', '-7 days')
        `);
        
        const recentStories = await this.db.get(`
            SELECT COUNT(*) as count FROM stories 
            WHERE created_at >= datetime('now', '-7 days')
        `);

        return {
            totalUsers: totalUsers.count,
            totalStories: totalStories.count,
            totalCharacters: totalCharacters.count,
            adminUsers: adminUsers.count,
            recentUsers: recentUsers.count,
            recentStories: recentStories.count
        };
    }

    async getUserDetails(userId) {
        if (!this.db) throw new Error('Database not initialized');
        
        const user = await this.db.get('SELECT * FROM users WHERE id = ?', [userId]);
        if (!user) return { user: null };
        
        const stories = await this.db.all('SELECT * FROM stories WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        const characters = await this.db.all('SELECT * FROM characters WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        
        return {
            user,
            stories,
            characters,
            stats: {
                totalStories: stories.length,
                totalCharacters: characters.length
            }
        };
    }

    async createPasswordResetToken(userId) {
        if (!this.db) throw new Error('Database not initialized');
        
        const crypto = require('crypto');
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
        
        await this.db.run(
            'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
            [userId, token, expiresAt.toISOString()]
        );
        
        return token;
    }

    async deleteUserAccount(userId) {
        if (!this.db) throw new Error('Database not initialized');
        
        // Delete user's stories, characters, and then the user
        await this.db.run('DELETE FROM stories WHERE user_id = ?', [userId]);
        await this.db.run('DELETE FROM characters WHERE user_id = ?', [userId]);
        await this.db.run('DELETE FROM password_reset_tokens WHERE user_id = ?', [userId]);
        await this.db.run('DELETE FROM users WHERE id = ?', [userId]);
    }

    async updateUserAdminStatus(userId, isAdmin) {
        if (!this.db) throw new Error('Database not initialized');
        
        await this.db.run('UPDATE users SET is_admin = ? WHERE id = ?', [isAdmin ? 1 : 0, userId]);
    }
}

module.exports = new DatabaseService();