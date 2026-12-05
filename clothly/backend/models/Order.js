const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name: String,
  qty: { type: Number, required: true },
  price: { type: Number, required: true },
  image: String,
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    address: { type: String },
    checkoutId: String,
    subtotal: Number,
    shipping: Number,
    paymentMethod: { type: String, enum: ["cash_on_delivery"] },
    status: { type: String, default: "Pending" },
    paidAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, checkoutId: 1 }, { unique: true, partialFilterExpression: { checkoutId: { $type: "string" } } });
orderSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);