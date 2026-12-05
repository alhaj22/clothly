const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

dotenv.config();

async function seed() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters and at most 72 bytes.");
  }
  await connectDB();
  await User.init();
  const existing = await User.findOne({ email });
  if (existing) throw new Error("That email already belongs to an account. Use a new address.");
  await User.create({ name: "Store Admin", email, password: await bcrypt.hash(password, 12), isAdmin: true });
  console.log("Store admin created.");
}

seed().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
