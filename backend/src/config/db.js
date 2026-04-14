const mongoose = require("mongoose");
const { getSecret } = require("./aws");

let isConnected = false;

async function connectDB() {
  if (isConnected) return;

  const mongoUri = await getSecret(process.env.MONGO_SECRET_NAME);
  await mongoose.connect(mongoUri);

  isConnected = true;
}

module.exports = connectDB;