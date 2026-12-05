const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    price: { type: Number, required: true, default: 0, min: 0, max: 1000000, validate: (value) => Number(value.toFixed(2)) === value },
    description: { type: String, default: "", maxlength: 5000 },
    category: { type: String, default: "", trim: true, maxlength: 80 },
    image: { type: String, default: "" }, // URL or /uploads/...
    countInStock: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);