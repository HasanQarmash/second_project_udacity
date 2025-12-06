import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { OrderController } from "../controllers/orderController";

const orderRouter = Router();
const orderController = new OrderController();

/**
 * All order endpoints require authentication
 */

/**
 * Get specific order details
 */
orderRouter.get(
  "/:id",
  authenticate,
  orderController.getOrderDetails.bind(orderController) as any
);

/**
 * Get user's active/current order
 */
orderRouter.get(
  "/user/:userId/active",
  authenticate,
  orderController.getActiveOrderForUser.bind(orderController) as any
);

/**
 * Get user's order history
 */
orderRouter.get(
  "/user/:userId/history",
  authenticate,
  orderController.getOrderHistory.bind(orderController) as any
);

/**
 * Create new order
 */
orderRouter.post(
  "/",
  authenticate,
  orderController.createNewOrder.bind(orderController) as any
);

/**
 * Add item/product to order
 */
orderRouter.post(
  "/:id/items",
  authenticate,
  orderController.addItemToOrder.bind(orderController) as any
);

/**
 * Update order status
 */
orderRouter.put(
  "/:id",
  authenticate,
  orderController.updateOrderStatus.bind(orderController) as any
);

export default orderRouter;
