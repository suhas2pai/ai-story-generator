const { sql } = require('@vercel/postgres');

class DatabaseService {
    async init() {
        // Create tables if they don't exist
        await this.createTables();
        return sql;
    }

    async createTables() {
        try {
            // Create users table
            await sql`
                CREATE TABLE IF NOT EXISTS users (
                    id SERIAL PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    name TEXT,
                    is_admin BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `;

            // Create characters table
            await sql`
                CREATE TABLE IF NOT EXISTS characters (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                    name TEXT NOT NULL,
                    age INTEGER,
                    personality TEXT,
                    appearance TEXT,
                    favorite_things TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `;

            // Create stories table
            await sql`
                CREATE TABLE IF NOT EXISTS stories (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                    character_id INTEGER REFERENCES characters(id) ON DELETE SET NULL,
                    title TEXT NOT NULL,
                    theme TEXT NOT NULL,
                    age_group TEXT,
                    tone TEXT,
                    length TEXT,
                    content TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `;

            // Create password reset tokens table
            await sql`
                CREATE TABLE IF NOT EXISTS password_reset_tokens (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                    token TEXT UNIQUE NOT NULL,
                    expires_at TIMESTAMP NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `;

            console.log('✅ Database tables initialized');
        } catch (error) {
            console.error('Database initialization error:', error);
            throw error;
        }
    }

    async query(text, params) {
        try {
            const result = await sql.query(text, params);
            return result;
        } catch (error) {
            console.error('Database query error:', error);
            throw error;
        }
    }
}

// Singleton instance
const database = new DatabaseService();

module.exports = database;
