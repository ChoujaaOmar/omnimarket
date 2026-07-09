const multer = require("multer");
const path = require("path");
const fs = require("fs").promises;
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        // 1. Pull title, category, and vendor_id from req.body
        const title = req.body.title || "product";
        const category = req.body.category || "category";
        const vendorId = req.body.vendor_id || "unknown_vendor";

        // 2. Sanitize strings (replace spaces and special characters with underscores)
        const cleanTitle = title.toLowerCase().replace(/[^a-z0-9]/gi, "_");
        const cleanCategory = category
            .toLowerCase()
            .replace(/[^a-z0-9]/gi, "_");
        const cleanVendorId = vendorId
            .toString()
            .toLowerCase()
            .replace(/[^a-z0-9]/gi, "_");

        // 3. Keep a unique timestamp to prevent duplicate name conflicts
        const timestamp = Date.now();

        // 4. Combine into the requested format: category_title_vendorid_timestamp.ext
        const finalFilename = `${cleanCategory}_${cleanTitle}_${cleanVendorId}_${timestamp}${path.extname(file.originalname)}`;

        cb(null, finalFilename);
    },
});
const upload = multer({ storage: storage });

const deleteImage = async (imageName) => {
    try {
        const imgpath = path.join(__dirname, "..", "uploads", imageName);
        await fs.unlink(imgpath);
        return true;
    } catch (err) {
        return false;
    }
};

module.exports = { upload, deleteImage };
