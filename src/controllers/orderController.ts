import { Request, Response } from "express";
import { Order } from "../models/Order";
import { parseId, ValidationError } from "../utils/validators";
import pool from "../config/database";

interface UserIdParams {
  userId: string;
}

interface OrderIdParams {
  id: string;
}

interface CreateOrderRequest {
  user_id: number;
}

interface AddProductRequest {
  product_id: number;
  quantity: number;
}

interface UpdateOrderStatusRequest {
  status: "active" | "complete";
}

/**
 * OrderController manages all order-related HTTP operations
 * Handles order creation, product management, and status updates
 */
export class OrderController {
  private orderService: Order;

  constructor(orderRepo?: Order) {
    this.orderService = orderRepo || new Order(pool);
  }

  /**
   * GET /orders/user/:userId/active - Get user's current active order
   */
  async getActiveOrderForUser(
    req: Request<UserIdParams>,
    res: Response
  ): Promise<void> {
    try {
      const userId = parseId(req.params?.userId, "user");
      const activeOrder = await this.orderService.getCurrentOrderByUser(userId);

      if (!activeOrder) {
        res.status(404).json({
          success: false,
          message: `No active order exists for user ${userId}`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: activeOrder,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
        return;
      }
      console.error("Error retrieving active order:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve active order",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * GET /orders/user/:userId/history - Get user's completed orders
   */
  async getOrderHistory(
    req: Request<UserIdParams>,
    res: Response
  ): Promise<void> {
    try {
      const userId = parseId(req.params?.userId, "user");
      const completedOrders = await this.orderService.getCompletedOrdersByUser(
        userId
      );

      res.status(200).json({
        success: true,
        count: completedOrders.length,
        data: completedOrders,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
        return;
      }
      console.error("Error retrieving order history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve order history",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * POST /orders - Create new order for user
   */
  async createNewOrder(
    req: Request<{}, {}, CreateOrderRequest>,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.body;

      if (!user_id || typeof user_id !== "number") {
        res.status(400).json({
          success: false,
          message: "Missing or invalid required field: user_id",
        });
        return;
      }

      const createdOrder = await this.orderService.create(user_id);

      res.status(201).json({
        success: true,
        message: "Order created successfully",
        data: createdOrder,
      });
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create order",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * POST /orders/:id/items - Add product to order
   */
  async addItemToOrder(
    req: Request<OrderIdParams, {}, AddProductRequest>,
    res: Response
  ): Promise<void> {
    try {
      const orderId = parseId(req.params?.id, "order");
      const { product_id, quantity } = req.body;

      // Validation
      if (!product_id || !quantity) {
        res.status(400).json({
          success: false,
          message: "Missing required fields: product_id, quantity",
        });
        return;
      }

      if (typeof quantity !== "number" || quantity <= 0) {
        res.status(400).json({
          success: false,
          message: "Quantity must be a positive number",
        });
        return;
      }

      // Verify order exists and is active
      const existingOrder = await this.orderService.getById(orderId);
      if (!existingOrder) {
        res.status(404).json({
          success: false,
          message: `Order ${orderId} does not exist`,
        });
        return;
      }

      if (existingOrder.status !== "active") {
        res.status(400).json({
          success: false,
          message: "Cannot add items to a completed order",
        });
        return;
      }

      const addedItem = await this.orderService.addProduct(
        orderId,
        product_id,
        quantity
      );

      res.status(201).json({
        success: true,
        message: "Item added to order successfully",
        data: addedItem,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
        return;
      }
      console.error("Error adding item to order:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add item to order",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * PUT /orders/:id - Update order status
   */
  async updateOrderStatus(
    req: Request<OrderIdParams, {}, UpdateOrderStatusRequest>,
    res: Response
  ): Promise<void> {
    try {
      const orderId = parseId(req.params?.id, "order");
      const { status } = req.body;

      if (!status) {
        res.status(400).json({
          success: false,
          message: "Missing required field: status",
        });
        return;
      }

      const validStatuses = ["active", "complete"];
      if (!validStatuses.includes(status)) {
        res.status(400).json({
          success: false,
          message: `Status must be one of: ${validStatuses.join(", ")}`,
        });
        return;
      }

      const updatedOrder = await this.orderService.updateStatus(orderId, status);

      if (!updatedOrder) {
        res.status(404).json({
          success: false,
          message: `Order ${orderId} does not exist`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: `Order status updated to ${status}`,
        data: updatedOrder,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
        return;
      }
      console.error("Error updating order status:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update order status",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * GET /orders/:id - Get order details by ID
   */
  async getOrderDetails(
    req: Request<OrderIdParams>,
    res: Response
  ): Promise<void> {
    try {
      const orderId = parseId(req.params?.id, "order");
      const order = await this.orderService.getById(orderId);

      if (!order) {
        res.status(404).json({
          success: false,
          message: `Order ${orderId} does not exist`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: order,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
        return;
      }
      console.error("Error retrieving order details:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve order details",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}
