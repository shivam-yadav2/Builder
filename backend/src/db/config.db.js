const mongoose = require("mongoose");

// Never log the connection string: it contains the database password.
const connectDB = async () => {
  const { connection } = await mongoose.connect(process.env.URI);
  console.log(`MongoDB connected to host: ${connection.host}`);
};

module.exports = connectDB;
