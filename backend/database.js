// backend/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'audience_data.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeTables();
    }
});

function initializeTables() {
    db.serialize(() => {
        // 1. Comments Table
        db.run(`CREATE TABLE IF NOT EXISTS comments (
            id TEXT PRIMARY KEY,
            platform TEXT NOT NULL, -- 'youtube' or 'instagram'
            author TEXT,
            text TEXT NOT NULL,
            category TEXT, -- 'question', 'feedback', 'testimonial', 'request', 'reaction'
            topic_tags TEXT, -- Stored as comma-separated string or JSON string
            opportunity_score INTEGER,
            is_handled BOOLEAN DEFAULT 0,
            ai_draft_reply TEXT
        )`);

        // 2. Topics Table (for the Dashboard Topic Cards)
        db.run(`CREATE TABLE IF NOT EXISTS topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE,
            mention_count INTEGER DEFAULT 1
        )`);

        // 3. Generated Video Ideas (Backed by comments)
        db.run(`CREATE TABLE IF NOT EXISTS video_ideas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            description TEXT,
            format_type TEXT,
            demand_score INTEGER,
            topic_id INTEGER,
            source_platforms TEXT, -- e.g., 'youtube,instagram'
            FOREIGN KEY (topic_id) REFERENCES topics(id)
        )`);
    });
}

module.exports = db;