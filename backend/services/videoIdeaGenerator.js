// backend/services/videoIdeaGenerator.js
const { OpenAI } = require('openai');
const db = require('../database');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function generateVideoIdeasForTopic(topicName) {
    return new Promise((resolve, reject) => {
        // 1. Fetch the actual comments backing this topic
        const query = `
            SELECT text, platform, category 
            FROM comments, json_each(comments.topic_tags)
            WHERE json_each.value = ? AND opportunity_score >= 3
            LIMIT 20
        `;

        db.all(query, [topicName], async (err, comments) => {
            if (err) return reject(err);
            if (comments.length === 0) return resolve([]);

            // 2. Prompt GPT-4o to act as a YouTube Strategist
            const systemPrompt = `You are a viral YouTube strategist for top-tier creators (like Varun Mayya). 
            Based on the following real audience comments, generate 2 highly actionable video concepts.
            Return JSON strictly in this format:
            {
                "ideas": [
                    {
                    "title": "A clickable, high-CTR YouTube title",
                    "description": "Brief summary of the video arc",
                    "format_type": "Tutorial, Vlog, Case Study, or Q&A",
                    "hook_suggestion": "The first 5 seconds script to retain viewers",
                    "key_audience_phrases": ["exact phrase 1", "exact phrase 2"],
                    "alternative_titles": ["Alt Title Option 1", "Alt Title Option 2", "Alt Title Option 3"]
                    }
                ]
            }`;

            try {
                const response = await openai.chat.completions.create({
                    model: "gpt-4o",
                    response_format: { type: "json_object" },
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: JSON.stringify(comments) }
                    ],
                    temperature: 0.7 // Slightly higher temperature for creative titles
                });

                const parsed = JSON.parse(response.choices[0].message.content);
                resolve(parsed.ideas || []);
            } catch (error) {
                console.error("AI Idea Generation Error:", error);
                reject(error);
            }
        });
    });
}

module.exports = { generateVideoIdeasForTopic };