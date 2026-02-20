const mongoose = require("mongoose");
const dns = require("dns");

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) throw new Error("MONGO_URI is missing in .env");

    // ✅ Force reliable public DNS (fixes querySrv ECONNREFUSED)
    dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);


    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(`❌ MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
