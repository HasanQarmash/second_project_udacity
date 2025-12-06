import { Router } from "express";
import { Product } from "../models/Product";
import { ProductController } from "../controllers/productController";
import { authenticate } from "../middlewares/authMiddleware";
import { validateProductInput } from "../middlewares/validateProduct";
import pool from "../config/database";

const productRouter = Router();
const productRepository = new Product(pool);
const productController = new ProductController(productRepository);

/**
 * Public routes - anyone can view products
 */
productRouter.get(
  "/",
  productController.getAllProducts.bind(productController)
);

productRouter.get(
  "/search/:term",
  productController.searchProducts.bind(productController)
);

productRouter.get(
  "/category/:category",
  productController.getProductsByCategory.bind(productController)
);

productRouter.get(
  "/details/:id",
  productController.getProductById.bind(productController)
);

/**
 * Protected routes - only authenticated users can create products
 */
productRouter.post(
  "/",
  authenticate,
  validateProductInput,
  productController.createNewProduct.bind(productController)
);

export default productRouter;
