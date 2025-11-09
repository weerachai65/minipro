import sql from '../lib/db';

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  stock: number;
  created_at?: Date;
  updated_at?: Date;
}

export class ProductModel {
  /**
   * Get all products
   */
  static async getAll(): Promise<Product[]> {
    return await sql<Product[]>`
      SELECT * FROM products
      ORDER BY created_at DESC
    `;
  }

  /**
   * Get product by ID
   */
  static async getById(id: number): Promise<Product | null> {
    const [product] = await sql<Product[]>`
      SELECT * FROM products
      WHERE id = ${id}
    `;
    return product || null;
  }

  /**
   * Get products by category
   */
  static async getByCategory(category: string): Promise<Product[]> {
    return await sql<Product[]>`
      SELECT * FROM products
      WHERE category = ${category}
      ORDER BY created_at DESC
    `;
  }

  /**
   * Create new product
   */
  static async create(data: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const [product] = await sql<Product[]>`
      INSERT INTO products (name, price, category, image, description, stock)
      VALUES (${data.name}, ${data.price}, ${data.category}, ${data.image}, ${data.description}, ${data.stock})
      RETURNING *
    `;
    return product;
  }

  /**
   * Update product
   */
  static async update(id: number, data: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>): Promise<Product | null> {
    const [product] = await sql<Product[]>`
      UPDATE products
      SET 
        name = COALESCE(${data.name ?? null}, name),
        price = COALESCE(${data.price ?? null}, price),
        category = COALESCE(${data.category ?? null}, category),
        image = COALESCE(${data.image ?? null}, image),
        description = COALESCE(${data.description ?? null}, description),
        stock = COALESCE(${data.stock ?? null}, stock),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return product || null;
  }

  /**
   * Delete product
   */
  static async delete(id: number): Promise<boolean> {
    const result = await sql`
      DELETE FROM products
      WHERE id = ${id}
    `;
    return result.count > 0;
  }

  /**
   * Update stock (for orders)
   */
  static async updateStock(id: number, quantity: number): Promise<Product | null> {
    const [product] = await sql<Product[]>`
      UPDATE products
      SET stock = stock - ${quantity}
      WHERE id = ${id} AND stock >= ${quantity}
      RETURNING *
    `;
    return product || null;
  }
}
