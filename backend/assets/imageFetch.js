const fs = require("fs");
const path = require("path");

/**
 * Reads all images from a directory and returns an array of structured image URLs.
 * @param {string} directoryPath - The physical path to the local folder.
 * @returns {string[]} Array of image URLs formatted as '/src/assets/images/filename'
 */
function getImageUrls(directoryPath) {
    try {
        // Supported image extensions
        const imageExtensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".gif",
            ".webp",
            ".svg",
            ".avif",
        ];

        // Read all files in the given directory
        const files = fs.readdirSync(directoryPath);

        // Filter for files matching our image extensions and map them to the URL format
        const imageUrls = files
            .filter((file) => {
                const ext = path.extname(file).toLowerCase();
                return imageExtensions.includes(ext);
            })
            .map((file) => `/images/${file}`);

        return imageUrls;
    } catch (error) {
        console.error("Error reading the directory:", error);
        return [];
    }
}

// --- Example Usage ---
// Target the folder where your images are stored on your server/disk
const pathfolder = path.join(__dirname, "images");
module.exports = getImageUrls(pathfolder);
