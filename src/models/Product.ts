import { Pool } from "pg";

export interface IProduct {
  id?: number;
  name: string;
  price: number;
  category: string;
}

/**
 * ProductRepository handles all product-related database operations
 */
export class Product {
  constructor(private dbPool: Pool) { }

  /**
   * Retrieve all products with pagination support
   */
  async getAll(limit: number = 100, offset: number = 0): Promise<IProduct[]> {
    try {
      const query = `
        SELECT id, name, price, category
        FROM products
        ORDER BY name ASC
        LIMIT $1 OFFSET $2
      `;
      const result = await this.dbPool.query(query, [limit, offset]);
      return result.rows;
    } catch (error) {
      console.error("Error retrieving all products:", error);
      throw error;
    }
  }

  /**
   * Find product by ID
   */
  async getById(productId: number): Promise<IProduct | null> {
    try {
      const query = `
        SELECT id, name, price, category
        FROM products
        WHERE id = $1
      `;
      const result = await this.dbPool.query(query, [productId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error(`Error fetching product ${productId}:`, error);
      throw error;
    }
  }

  /**
   * Insert new product into database
   */
  async insert(productData: IProduct): Promise<IProduct> {
    try {
      const query = `
        INSERT INTO products (name, price, category)
        VALUES ($1, $2, $3)
        RETURNING id, name, price, category
      `;
      const result = await this.dbPool.query(query, [
        productData.name,
        productData.price,
        productData.category,
      ]);
      return result.rows[0];
    } catch (error) {
      console.error("Error inserting product:", error);
      throw error;
    }
  }

  /**
   * Find all products by category
   */
  async getByCategory(categoryName: string): Promise<IProduct[]> {
    try {
      const query = `
        SELECT id, name, price, category
        FROM products
        WHERE category = $1
        ORDER BY name ASC
      `;
      const result = await this.dbPool.query(query, [categoryName]);
      return result.rows;
    } catch (error) {
      console.error(`Error fetching products by category ${categoryName}:`, error);
      throw error;
    }
  }

  /**
   * Search products by name pattern
   */
  async searchByName(searchTerm: string): Promise<IProduct[]> {
    try {
      const query = `
        SELECT id, name, price, category
        FROM products
        WHERE name ILIKE $1
        ORDER BY name ASC
      `;
      const result = await this.dbPool.query(query, [`%${searchTerm}%`]);
      return result.rows;
    } catch (error) {
      console.error(`Error searching products with term "${searchTerm}":`, error);
      throw error;
    }
  }

  /**
   * Update product information
   */
  async update(productId: number, productData: Partial<IProduct>): Promise<IProduct | null> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (productData.name !== undefined) {
        updates.push(`name = $${paramIndex++}`);
        values.push(productData.name);
      }
      if (productData.price !== undefined) {
        updates.push(`price = $${paramIndex++}`);
        values.push(productData.price);
      }
      if (productData.category !== undefined) {
        updates.push(`category = $${paramIndex++}`);
        values.push(productData.category);
      }

      if (updates.length === 0) {
        return this.getById(productId);
      }

      values.push(productId);
      const query = `
        UPDATE products
        SET ${updates.join(", ")}
        WHERE id = $${paramIndex}
        RETURNING id, name, price, category
      `;
      const result = await this.dbPool.query(query, values);
      return result.rows[0] || null;
    } catch (error) {
      console.error(`Error updating product ${productId}:`, error);
      throw error;
    }
  }

  /**
   * Delete product from database
   */
  async delete(productId: number): Promise<boolean> {
    try {
      const query = "DELETE FROM products WHERE id = $1";
      const result = await this.dbPool.query(query, [productId]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      console.error(`Error deleting product ${productId}:`, error);
      throw error;
    }
  }
}
