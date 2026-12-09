import "dotenv/config";
import connectDB from "./config/db.js";
import app from "./app.js";

if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET is missing. Copy server/.env.example to server/.env.");
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

// Connect to MongoDB Atlas first, then start accepting requests.
connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 LifeLink API running on http://localhost:${PORT}`));
});
