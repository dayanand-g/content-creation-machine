const multer = require('multer');

// Store files in memory to parse them directly without saving to disk
const storage = multer.memoryStorage();

// Accept an array of files (to support folder uploads)
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit per file for large exports
});

module.exports = upload;