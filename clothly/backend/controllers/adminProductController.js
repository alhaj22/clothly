const Product = require("../models/Product");

// GET /api/admin/products
exports.adminGetProducts = async (req, res, next) => {
  try {
    const products = await Product.find({}).select("-image -description").sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/products/:id
exports.adminGetProduct = async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: "Product not found" });
    res.json(p);
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/products
exports.adminCreateProduct = async (req, res, next) => {
  try {
    const { name, price, description, category, image, countInStock } = req.body;
    if (!name || price == null) return res.status(400).json({ message: "Missing fields" });
    const product = await Product.create({
      name,
      price,
      description: description || "",
      category: category || "",
      image: image || "",
      countInStock: countInStock || 0,
    });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

// PUT /api/admin/products/:id
exports.adminUpdateProduct = async (req, res, next) => {
  try {
    const { expectedStock } = req.body;
    const filter = { _id: req.params.id };
    if (expectedStock !== undefined) {
      if (!Number.isSafeInteger(expectedStock) || expectedStock < 0) {
        return res.status(400).json({ message: "Invalid expected stock." });
      }
      filter.countInStock = expectedStock;
    }
    const fields = ["name", "price", "description", "category", "image", "countInStock"];
    const updates = Object.fromEntries(fields.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]));
    const product = await Product.findOneAndUpdate(filter, { $set: updates }, { new: true, runValidators: true });
    if (!product && expectedStock !== undefined) return res.status(409).json({ message: "Inventory changed. Reload the product before editing stock." });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/products/:id
exports.adminDeleteProduct = async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: "Product not found" });
    await p.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/products/upload
exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const base64 = req.file.buffer.toString("base64");
    const dataUrl = `data:${req.file.mimetype};base64,${base64}`;
    res.json({ url: dataUrl });
  } catch (err) {
    next(err);
  }
};