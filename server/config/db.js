import dns from "dns";
import mongoose from "mongoose";

/**
 * Some ISPs' DNS servers refuse the SRV lookup that "mongodb+srv://" links need
 * (error: "querySrv EREFUSED"). Asking Google / Cloudflare DNS first fixes that;
 * the computer's own DNS servers stay in the list as a fallback.
 */
try {
  dns.setServers(["8.8.8.8", "1.1.1.1", ...dns.getServers().filter((s) => !["8.8.8.8", "1.1.1.1"].includes(s))]);
} catch {
  /* keep the default DNS servers */
}

/**
 * Connects Mongoose to MongoDB Atlas using MONGO_URI from .env.
 * The process exits if the database is unreachable, because every API depends on it.
 */
export default async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error("❌ MONGO_URI is missing. Copy server/.env.example to server/.env and add your Atlas URI.");
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    if (/EREFUSED|ENOTFOUND|ETIMEOUT/.test(error.message)) {
      console.error("   -> Internet/DNS problem. Try a different Wi-Fi or mobile hotspot, then run again.");
    } else if (/auth|password|credentials/i.test(error.message)) {
      console.error("   -> Wrong username/password in MONGO_URI. Check Atlas > Database Access.");
    } else {
      console.error("   -> In Atlas open Network Access > Add IP Address > Allow Access from Anywhere.");
    }
    process.exit(1);
  }
}
