const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/team2_lms";

  if (process.env.NODE_ENV === "test") {
    console.log("Test mode: using in-memory fallback store");
    return null;
  }

  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${uri}`);
    return mongoose.connection;
  } catch (error) {
    console.warn("MongoDB connection failed. API will continue with in-memory fallback data.");
    console.warn(error.message);
    return null;
  }
};

module.exports = connectDB;
