const mongoose = require("mongoose");
require("dotenv").config();
const connectDB = require("../config/db");
const Product = require("../models/Product");

const demo = [
  ["Everyday Cotton Tee", "T-Shirts", 24, "A relaxed ivory crewneck with a soft cotton feel.", "cotton-tee"],
  ["Field Utility Overshirt", "Outerwear", 68, "An olive button-front layer with practical patch pockets.", "utility-overshirt"],
  ["Studio Pleated Trouser", "Bottoms", 58, "Straight-leg charcoal trousers with a soft front pleat.", "pleated-trousers"],
  ["Market Canvas Tote", "Accessories", 28, "A natural canvas carryall with olive handles.", "canvas-tote"],
];

async function seedDemo() {
  if (process.env.NODE_ENV === "production" || process.env.ENABLE_DEMO_SEED !== "true") {
    throw new Error("Demo catalog seeding requires ENABLE_DEMO_SEED=true in development.");
  }

  await connectDB();
  for (const [name, category, price, description, slug] of demo) {
    await Product.updateOne({ name }, {
      $setOnInsert: { name, category, price, description, image: `/images/${slug}.webp`, countInStock: 12 },
    }, { upsert: true, runValidators: true });
  }
  console.log("Demo catalog is available. Existing products were preserved.");
}

seedDemo().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
