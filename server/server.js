import "dotenv/config";
import app from "./src/app.js";
import connectToDB from "./src/config/db.js";
import { configureCloudinary } from "./src/config/cloudinary.js";
import logger from "./src/utils/logger.js";
import { seedCategories } from "./src/utils/seeder.js";

const PORT = process.env.PORT || 3000;

configureCloudinary();

connectToDB().then(() => {
  app.listen(PORT, async () => {
    logger.info(`🚀 Server running on port ${PORT}`);
    await seedCategories();
  });
}).catch((err) => {
  logger.error(`Database connection failed: ${err.message}`);
}); 
