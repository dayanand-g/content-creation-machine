const { isActionableComment } = require('../utils/noiseFilter');

/**
 * Parses Meta's complex JSON export structure to extract raw text.
 * @param {Buffer} fileBuffer - The uploaded JSON file buffer.
 * @returns {Array<{id: string, text: string, author: string}>}
 */
function parseInstagramJSON(fileBuffer) {
    try {
        const fileContent = fileBuffer.toString('utf-8');
        const data = JSON.parse(fileContent);
        let extractedComments = [];

        // Meta's export formats vary. We will use a recursive function 
        // to hunt for "value" or "text" keys inside the massive JSON tree.
        function extractText(obj) {
            if (typeof obj === 'string') {
                if (isActionableComment(obj)) {
                    extractedComments.push({
                        id: `ig_${Date.now()}_${Math.random().toString(36).substring(7)}`,
                        text: obj,
                        author: "Unknown IG User" // Meta often separates authors from comments
                    });
                }
            } else if (Array.isArray(obj)) {
                obj.forEach(item => extractText(item));
            } else if (typeof obj === 'object' && obj !== null) {
                // Look for specific keys Meta uses
                if (obj.value) extractText(obj.value);
                else if (obj.text) extractText(obj.text);
                else {
                    Object.values(obj).forEach(val => extractText(val));
                }
            }
        }

        extractText(data);
        return extractedComments;
    } catch (error) {
        console.error("Failed to parse Instagram JSON file:", error);
        return [];
    }
}

module.exports = { parseInstagramJSON };