const mongoose = require("mongoose");

let connection;
module.exports = function connectDB() {
  if (!connection) {
    connection = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
};
