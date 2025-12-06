import { Request, Response } from "express";
import { Product, IProduct } from "../models/Product";

interface ProductIdParam {
  id: string;
}

interface CategoryParam {
  category: string;
}

/**
 * ProductController manages all product-related HTTP endpoints
 * Handles retrieving, creating, and searching products
 */
export class ProductController {
  constructor(private productService: Product) { }

  /**
   * GET /products - Retrieve all available products
   */
  async getAllProducts(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;

      const products = await this.productService.getAll(limit, offset);

      res.status(200).json({
        success: true,
        count: products.length,
        data: products,
      });
    } catch (error) {
      console.error("Error retrieving products:", error);
      res.status(500).json({
        success: false,
        message: "Unable to retrieve products",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * GET /products/:id - Retrieve specific product by ID
   */
  async getProductById(req: Request<ProductIdParam>, res: Response): Promise<void> {
    try {
      const productIdStr = req.params?.id;

      if (!productIdStr || !/^\d+$/.test(productIdStr)) {
        res.status(400).json({
          success: false,
          message: "Invalid product ID format",
        });
        return;
      }

      const productId = parseInt(productIdStr, 10);
      const product = await this.productService.getById(productId);

      if (!product) {
        res.status(404).json({
          success: false,
          message: `Product with ID ${productId} does not exist`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch product",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * GET /products/category/:category - Get products by category
   */
  async getProductsByCategory(req: Request<CategoryParam>, res: Response): Promise<void> {
    try {
      const categoryName = req.params?.category || "";

      if (!categoryName.trim()) {
        res.status(400).json({
          success: false,
          message: "Category name is required",
        });
        return;
      }

      const products = await this.productService.getByCategory(categoryName);

      res.status(200).json({
        success: true,
        count: products.length,
        data: products,
      });
    } catch (error) {
      console.error("Error fetching products by category:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch products by category",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * POST /products - Create new product
   */
  async createNewProduct(req: Request, res: Response): Promise<void> {
    try {
      const productData: IProduct = req.body;

      const createdProduct = await this.productService.insert(productData);

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: createdProduct,
      });
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create product",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * GET /products/search/:term - Search products by name
   */
  async searchProducts(req: Request<{ term: string }>, res: Response): Promise<void> {
    try {
      const searchTerm = req.params?.term || "";

      if (!searchTerm.trim()) {
        res.status(400).json({
          success: false,
          message: "Search term is required",
        });
        return;
      }

      const results = await this.productService.searchByName(searchTerm);

      res.status(200).json({
        success: true,
        count: results.length,
        searchTerm: searchTerm,
        data: results,
      });
    } catch (error) {
      console.error("Error searching products:", error);
      res.status(500).json({
        success: false,
        message: "Failed to search products",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}
