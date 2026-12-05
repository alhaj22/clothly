const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");

const SHIPPING_CENTS = 500;
const FREE_SHIPPING_CENTS = 5000;

function orderError(status, message) {
  return Object.assign(new Error(message), { status });
}

exports.createOrder = async (req, res, next) => {
  const { items, address, checkoutId, expectedTotal } = req.body || {};
  const shippingAddress = typeof address === "string" ? address.trim() : "";
  if (!Array.isArray(items) || items.length < 1 || items.length > 100 || shippingAddress.length < 10 || shippingAddress.length > 500 ||
      typeof checkoutId !== "string" || !/^[a-f0-9-]{36}$/i.test(checkoutId)) {
    return res.status(400).json({ message: "A valid bag and full delivery address are required." });
  }

  const quantities = new Map();
  for (const item of items) {
    const id = item?.product || item?._id;
    if (!mongoose.isObjectIdOrHexString(id) || !Number.isSafeInteger(item.qty) || item.qty < 1 || item.qty > 999) {
      return res.status(400).json({ message: "Invalid item or quantity." });
    }
    const key = String(id).toLowerCase();
    quantities.set(key, (quantities.get(key) || 0) + item.qty);
  }

  const lookup = { user: req.user._id, checkoutId };
  try {
    const order = await mongoose.connection.transaction(async (session) => {
      const existing = await Order.findOne(lookup).session(session);
      if (existing) return existing;

      let subtotalCents = 0;
      const preparedItems = [];
      for (const [id, qty] of [...quantities].sort(([a], [b]) => a.localeCompare(b))) {
        const product = await Product.findOneAndUpdate(
          { _id: id, countInStock: { $gte: qty } },
          { $inc: { countInStock: -qty } },
          { session }
        );
        if (!product) throw orderError(409, "An item is unavailable in the requested quantity. Review your bag.");
        const priceCents = Math.round(product.price * 100);
        if (!Number.isSafeInteger(priceCents) || priceCents < 0) throw orderError(409, "An item has an invalid price.");
        subtotalCents += priceCents * qty;
        preparedItems.push({ product: product._id, name: product.name, qty, price: priceCents / 100 });
      }
      const shippingCents = subtotalCents >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
      const total = (subtotalCents + shippingCents) / 100;
      if (expectedTotal !== total) throw orderError(409, "The price changed. Refresh your bag before ordering.");
      const [created] = await Order.create([{
        ...lookup,
        items: preparedItems,
        subtotal: subtotalCents / 100,
        shipping: shippingCents / 100,
        total,
        address: shippingAddress,
        paymentMethod: "cash_on_delivery",
      }], { session });
      return created;
    });
    return res.status(201).json(order);
  } catch (error) {
    if (error.code === 11000) {
      try {
        const existing = await Order.findOne(lookup);
        if (existing) return res.status(200).json(existing);
      } catch (lookupError) {
        return next(lookupError);
      }
    }
    return next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
};

exports.getAdminOrders = async (_req, res, next) => {
  try {
    res.json(await Order.find().sort({ createdAt: -1 }).populate("user", "name email"));
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  const previous = { Shipped: "Pending", Delivered: "Shipped" };
  const { status } = req.body || {};
  if (!mongoose.isObjectIdOrHexString(req.params.id) || !Object.hasOwn(previous, status)) {
    return res.status(400).json({ message: "Invalid order or status." });
  }
  try {
    const update = { status };
    if (status === "Delivered") update.paidAt = new Date();
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, status: previous[status], paymentMethod: "cash_on_delivery" },
      update,
      { new: true }
    );
    if (!order) return res.status(409).json({ message: "This order cannot move to that status." });
    return res.json(order);
  } catch (error) {
    return next(error);
  }
};
