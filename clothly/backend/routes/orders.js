const express = require("express");
const router = express.Router();
const { createOrder, getMyOrders, getAdminOrders, updateOrderStatus } = require("../controllers/orderController");
const { protect, admin } = require("../middleware/authMiddleware");

router.get("/mine", protect, getMyOrders);
router.get("/admin", protect, admin, getAdminOrders);
router.patch("/admin/:id", protect, admin, updateOrderStatus);
router.post("/", protect, createOrder);

module.exports = router;
