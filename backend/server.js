const { fetchAllYouTubeComments } = require('./services/youtubeService');
const { classifyCommentBatch } = require('./services/openaiService');
const { parseInstagramJSON } = require('./services/instagramService');
const { generateVideoIdeasForTopic } = require('./services/videoIdeaGenerator');
const upload = require('./middleware/upload');
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database'); // Initializes SQLite

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increased limit for JSON uploads

// youtube comment ingestion endpoint
app.post('/api/ingest/youtube', async (req, res) => {
    const { videoUrl } = req.body;
    if (!videoUrl) {
        return res.status(400).json({ error: "Missing parameter: videoUrl" });
    }

    try {
        // Step A: Extract all filtered comments
        const cleanComments = await fetchAllYouTubeComments(videoUrl);
        if (cleanComments.length === 0) {
            return res.status(200).json({ message: "No actionable comments found after applying noise filters." });
        }

        // Step B: Array batch processing loop (50 comments per iteration)
        const batchSize = 50;
        for (let i = 0; i < cleanComments.length; i += batchSize) {
            const batch = cleanComments.slice(i, i + batchSize);
            const classifiedMetadata = await classifyCommentBatch(batch);

            // Step C: Bulk insertion/upsert operations to SQLite
            db.serialize(() => {
                const stmt = db.prepare(`
                    INSERT OR REPLACE INTO comments 
                    (id, platform, author, text, category, topic_tags, opportunity_score) 
                    VALUES (?, 'youtube', ?, ?, ?, ?, ?)
                `);

                batch.forEach(comment => {
                    const meta = classifiedMetadata.find(m => m.id === comment.id) || {
                        category: 'general reaction',
                        topic_tags: [],
                        opportunity_score: 1
                    };

                    stmt.run(
                        comment.id,
                        comment.author,
                        comment.text,
                        meta.category,
                        JSON.stringify(meta.topic_tags),
                        meta.opportunity_score
                    );
                });
                stmt.finalize();
            });
        }

        res.status(200).json({ 
            success: true, 
            message: `Successfully processed and stored ${cleanComments.length} actionable comments.` 
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// instagram comment ingestion endpoint
app.post('/api/ingest/instagram', upload.array('ig_files'), async (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded." });
    }

    try {
        let allCleanComments = [];

        // Step A: Parse and filter all uploaded files in memory
        for (const file of req.files) {
            if (file.mimetype === 'application/json') {
                const comments = parseInstagramJSON(file.buffer);
                allCleanComments = allCleanComments.concat(comments);
            }
        }

        if (allCleanComments.length === 0) {
            return res.status(200).json({ message: "No actionable comments found in the uploaded files." });
        }

        // Step B: AI Batch Processing (Reusing Phase 2 logic)
        const batchSize = 50;
        let processedCount = 0;

        for (let i = 0; i < allCleanComments.length; i += batchSize) {
            const batch = allCleanComments.slice(i, i + batchSize);
            const classifiedMetadata = await classifyCommentBatch(batch);

            // Step C: Save to SQLite
            db.serialize(() => {
                const stmt = db.prepare(`
                    INSERT OR REPLACE INTO comments 
                    (id, platform, author, text, category, topic_tags, opportunity_score) 
                    VALUES (?, 'instagram', ?, ?, ?, ?, ?)
                `);

                batch.forEach(comment => {
                    const meta = classifiedMetadata.find(m => m.id === comment.id) || {
                        category: 'general reaction',
                        topic_tags: [],
                        opportunity_score: 1
                    };

                    stmt.run(
                        comment.id,
                        comment.author,
                        comment.text,
                        meta.category,
                        JSON.stringify(meta.topic_tags),
                        meta.opportunity_score
                    );
                });
                stmt.finalize();
            });
            processedCount += batch.length;
        }

        res.status(200).json({ 
            success: true, 
            message: `Successfully processed ${req.files.length} files. Saved ${processedCount} actionable Instagram insights.` 
        });

    } catch (error) {
        console.error("Instagram Ingest Error:", error);
        res.status(500).json({ error: "Internal server error during processing." });
    }
});

// analytics endpoint for top topics
app.get('/api/insights/topics', (req, res) => {
    // We calculate a "Demand Score" by multiplying the volume (mention_count) 
    // by the average opportunity score (1-5) the AI gave the comments.
    const query = `
        SELECT 
            json_each.value AS topic_name,
            COUNT(comments.id) AS mention_count,
            ROUND(AVG(comments.opportunity_score), 2) AS avg_opportunity_score,
            (COUNT(comments.id) * AVG(comments.opportunity_score)) AS demand_score,
            GROUP_CONCAT(DISTINCT comments.platform) AS platforms
        FROM comments, json_each(comments.topic_tags)
        WHERE comments.category IN ('question', 'feedback', 'content request')
        GROUP BY topic_name
        ORDER BY demand_score DESC
        LIMIT 10
    `;

    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ topics: rows });
    });
});

/**
 * POST /api/insights/generate-ideas
 * Triggers AI to create video concepts for a specific topic cluster
 */
app.post('/api/insights/generate-ideas', async (req, res) => {
    const { topicName } = req.body;
    if (!topicName) return res.status(400).json({ error: "topicName required" });

    try {
        const ideas = await generateVideoIdeasForTopic(topicName);
        res.json({ success: true, topic: topicName, ideas });
    } catch (error) {
        res.status(500).json({ error: "Failed to generate ideas" });
    }
});

// queue endpoint for unhandled comments
app.get('/api/queue', (req, res) => {
    const limit = req.query.limit || 50;
    const offset = req.query.offset || 0;

    const query = `
        SELECT id, platform, author, text, category, opportunity_score, ai_draft_reply
        FROM comments
        WHERE category IN ('question', 'feedback') AND is_handled = 0
        ORDER BY opportunity_score DESC
        LIMIT ? OFFSET ?
    `;

    db.all(query, [limit, offset], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ queue: rows });
    });
});

// PATCH endpoint to mark a comment as handled
app.patch('/api/queue/:id', (req, res) => {
    const query = `UPDATE comments SET is_handled = 1 WHERE id = ?`;
    db.run(query, [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: "Comment marked as handled." });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));