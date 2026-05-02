import mongoose from "mongoose";
import logger from "../utils/logger.js";

const connectToDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    logger.info("✅ MongoDB connected successfully");
  } catch (error) {
    logger.error(`❌ Failed to connect with DB: ${error.message}`);
    process.exit(1); // Shut down if database connection fails
  }
};

export default connectToDB;