const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();
  const dbName = process.env.MONGO_DB_NAME?.trim();
  const maxPoolSize = Number(process.env.MONGO_MAX_POOL_SIZE || 10);
  const serverSelectionTimeoutMS = Number(
    process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS || 10000
  );

  if (!mongoUri) {
    throw new Error("MONGO_URI is missing in environment variables");
  }

  const connectionOptions = {
    maxPoolSize,
    serverSelectionTimeoutMS,
  };

  if (dbName) {
    connectionOptions.dbName = dbName;
  }

  await mongoose.connect(mongoUri, connectionOptions);

  const isAtlas = mongoUri.includes("mongodb.net");
  // eslint-disable-next-line no-console
  console.log(`MongoDB connected (${isAtlas ? "Atlas" : "Local"})`);
};

module.exports = connectDB;
