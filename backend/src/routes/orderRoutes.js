import express from "express";
import {
  addOrderItems,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, addOrderItems);
router.get("/myorders", protect, getMyOrders);
router.patch("/:id/status", protect, admin, updateOrderStatus);
router.get("/:id", protect, getOrderById);

export default router;
