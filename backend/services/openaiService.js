const { OpenAI } = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Classifies a batch of comments using structured JSON output from GPT-4o.
 * @param {Array<{id: string, text: string}>} commentsBatch - Maximum 50 items recommended.
 * @returns {Promise<Array>} Classified analytical metadata mapping back to items.
 */
async function classifyCommentBatch(commentsBatch) {
    if (!commentsBatch || commentsBatch.length === 0) return [];

    const systemPrompt = `You are an expert audience research AI analyzer. 
Analyze the provided JSON array of raw user comments. For each item, return a corresponding analysis configuration object inside a root array named "analyses".

For each comment, identify:
1. "category": Strictly choose from ["question", "feedback", "testimonial", "content request", "general reaction"].
2. "topic_tags": An array of 1 to 3 explicit lowercase keyword strings identifying the primary context (e.g., ["authentication", "react state"]).
3. "opportunity_score": An integer from 1 to 5 indicating how high-value this is for driving a standalone video idea. (5 = highly actionable content suggestion/burning problem, 1 = trivial statement).

Return ONLY raw JSON conforming exactly to this structure:
{
  "analyses": [
    { "id": "comment_id_here", "category": "...", "topic_tags": ["tag1"], "opportunity_score": 5 }
  ]
}`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            response_format: { type: "json_object" }, // Strictly enforces standard JSON parse compliance
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: JSON.stringify(commentsBatch) }
            ],
            temperature: 0.2 // Lower variance to enforce schema adherence
        });

        const parsedData = JSON.parse(response.choices[0].message.content);
        return parsedData.analyses || [];
    } catch (error) {
        console.error("OpenAI Batch Classification Error:", error);
        return [];
    }
}

module.exports = { classifyCommentBatch };