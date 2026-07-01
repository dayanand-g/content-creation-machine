const axios = require('axios');
const { isActionableComment } = require('../utils/noiseFilter');

/**
 * Extracts and paginates through all YouTube comments for a specific video URL.
 * @param {string} videoUrl - Full YouTube video URL.
 * @returns {Promise<Array<{id: string, text: string, author: string}>>} Cleaned comments.
 */
async function fetchAllYouTubeComments(videoUrl) {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) throw new Error("Missing YOUTUBE_API_KEY in environment variables.");

    // Extract Video ID using robust RegEx
    const videoIdMatch = videoUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    if (!videoIdMatch) throw new Error("Invalid YouTube URL provided.");
    const videoId = videoIdMatch[1];

    let cleanComments = [];
    let nextPageToken = '';
    
    try {
        do {
            const response = await axios.get('https://www.googleapis.com/youtube/v3/commentThreads', {
                params: {
                    part: 'snippet',
                    videoId: videoId,
                    maxResults: 100, // Maximizing payload per page for network efficiency
                    pageToken: nextPageToken,
                    key: apiKey
                }
            });

            const items = response.data.items || [];
            
            for (const item of items) {
                const topLevelComment = item.snippet.topLevelComment.snippet;
                const rawText = topLevelComment.textDisplay;
                const commentId = item.id;
                const author = topLevelComment.authorDisplayName;

                // Inline Stream Filter application
                if (isActionableComment(rawText)) {
                    cleanComments.push({
                        id: commentId,
                        text: rawText,
                        author: author
                    });
                }
            }

            nextPageToken = response.data.nextPageToken || '';
        } while (nextPageToken); // Keeps paginating until YouTube returns no token

        return cleanComments;
    } catch (error) {
        console.error("YouTube Fetch Error:", error.response?.data || error.message);
        throw new Error("Failed to extract comments from YouTube API.");
    }
}

module.exports = { fetchAllYouTubeComments };