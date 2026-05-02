import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

/**
 * Uploads a file from local disk to Cloudinary and deletes it securely.
 *
 * @param {string} filePath - The local absolute path of the file chunk.
 * @param {string} folder - The Cloudinary destination folder.
 * @returns {Promise<Object>} - Contains public_id, url, and resource_type.
 */
export const uploadFromDisk = async (filePath, folder) => {
    try {
        const result = await cloudinary.uploader.upload(filePath, { 
            folder,
            resource_type: "auto" // Detect automatically between images/video
        });
        
        // Wipe file chunk from local server storage
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        return {
            public_id: result.public_id,
            url: result.secure_url,
            resource_type: result.resource_type
        };
    } catch (error) {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        throw error;
    }
};
