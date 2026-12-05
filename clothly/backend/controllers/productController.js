const mongoose = require("mongoose");
const Product = require("../models/Product");

const IMAGE_DATA = /^data:(image\/(?:jpeg|png|webp|gif|avif));base64,([A-Za-z0-9+/]+={0,2})$/;

function catalogProduct(product) {
  if (product.image?.startsWith("data:")) {
    product.image = `/api/products/${product._id}/image?v=${product.updatedAt?.getTime() || 0}`;
  }
  return product;
}

exports.getProducts = async (req, res, next) => {
  try {
    const limit = Math.max(0, Math.min(100, Number.parseInt(req.query.limit, 10) || 0));
    const products = await Product.find({}).sort({ createdAt: -1, _id: -1 }).limit(limit).lean();
    res.json(products.map(catalogProduct));
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: "Product not found" });
    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json({ message: "Product not found" });
    return res.json(catalogProduct(product));
  } catch (error) {
    return next(error);
  }
};

exports.getProductImage = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(404);
    const product = await Product.findById(req.params.id).select("image").lean();
    const data = product?.image?.match(IMAGE_DATA);
    if (!data) return res.sendStatus(404);

    res.set({ "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" });
    return res.type(data[1]).send(Buffer.from(data[2], "base64"));
  } catch (error) {
    return next(error);
  }
};
