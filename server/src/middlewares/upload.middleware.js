import multer from "multer";
import path from "path";
import os from "os";
import fs from "fs";

// Initialize hardware temp directory securely tracking missing pathways
const tempDir = path.join(os.tmpdir(), "uploads");
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, tempDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    // Permit all standard images, plus strictly MP4 and WebM for Cashback functionality
    if (file.mimetype.startsWith("image/") || file.mimetype === "video/mp4" || file.mimetype === "video/webm") {
        cb(null, true);
    } else {
        cb(new Error("Only image files and videos (.mp4, .webm) are allowed!"), false);
    }
};

export const uploadMedia = multer({ 
    storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit for videos and images
}).single("media");

export const uploadProductMedia = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit per image
    fileFilter
}).array("images", 5);
