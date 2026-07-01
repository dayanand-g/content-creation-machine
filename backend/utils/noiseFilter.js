const SPAM_PHRASES = [
    "check dm", 
    "link in bio", 
    "info sent", 
    "dm me", 
    "whatsapp", 
    "crypto", 
    "telegram"
];

/**
 * Validates whether a comment is actionable or pure noise.
 * @param {string} text - The raw comment string.
 * @returns {boolean} - True if clean/actionable, False if noise.
 */
function isActionableComment(text) {
    if (!text) return false;
    
    const cleaned = text.trim();

    // 1. Minimum length constraint (Exclude superficial engagement like "Wow", "Nice")
    if (cleaned.length < 10) {
        return false;
    }

    // 2. Emoji-only or Emoji-heavy character validation
    // Removes matches where the string is solely emojis, whitespace, and punctuation
    const emojiPunctuationRegex = /^[\s\p{Emoji}\p{Punctuation}]+$/u;
    if (emojiPunctuationRegex.test(cleaned)) {
        return false;
    }

    // 3. Spam Phrase Matching (Case-insensitive)
    const lowerText = cleaned.toLowerCase();
    const containsSpam = SPAM_PHRASES.some(phrase => lowerText.includes(phrase));
    if (containsSpam) {
        return false;
    }

    return true;
}

module.exports = { isActionableComment };