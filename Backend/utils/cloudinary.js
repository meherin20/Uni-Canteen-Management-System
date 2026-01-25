import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs'

const uploadOnCloudinary = async (file)=>{
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    try {
        if (!file) {
            throw new Error("No file provided for upload");
        }
        const result = await cloudinary.uploader.upload(file)
        fs.unlinkSync(file)
        return result.secure_url;
    } catch (error) {
        // Clean up file if it exists
        if (file && fs.existsSync(file)) {
            try {
                fs.unlinkSync(file);
            } catch (unlinkError) {
                console.error("Error deleting file:", unlinkError);
            }
        }
        console.error("Cloudinary upload error:", error);
        throw error; // Re-throw to let caller handle
    }
}

export default uploadOnCloudinary;