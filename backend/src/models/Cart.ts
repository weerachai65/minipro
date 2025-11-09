import sql from '../lib/db';

export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  created_at?: Date;
  product?: {
    id: number;
    name: string;
    price: number;
    image: string;
    category: string;
  };
}

export class CartModel {
  /**
   * Get all cart items for a user
   */
  static async getByUserId(userId: number) {
    const items = await sql<any[]>`
      SELECT 
        ci.id,
        ci.user_id,
        ci.product_id,
        ci.quantity,
        ci.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price as product_price,
        p.image as product_image,
        p.category as product_category
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ${userId}
      ORDER BY ci.created_at DESC
    `;

    const formattedItems = items.map(item => ({
      id: item.id,
      user_id: item.user_id,
      product_id: item.product_id,
      quantity: item.quantity,
      created_at: item.created_at,
      product: {
        id: item.product_id,
        name: item.product_name,
        price: Number(item.product_price),
        image: item.product_image,
        category: item.product_category,
      },
    }));

    const total = formattedItems.reduce(
      (sum, item) => sum + (item.product.price * item.quantity),
      0
    );

    return { items: formattedItems, total };
  }

  /**
   * Add item to cart (or update quantity if exists)
   */
  static async add(userId: number, productId: number, quantity: number) {
    // Check if item already exists in cart
    const [existing] = await sql<CartItem[]>`
      SELECT * FROM cart_items
      WHERE user_id = ${userId} AND product_id = ${productId}
    `;

    if (existing) {
      // Update quantity
      await sql`
        UPDATE cart_items
        SET quantity = quantity + ${quantity}
        WHERE user_id = ${userId} AND product_id = ${productId}
      `;
    } else {
      // Insert new item
      await sql`
        INSERT INTO cart_items (user_id, product_id, quantity)
        VALUES (${userId}, ${productId}, ${quantity})
      `;
    }

    return this.getByUserId(userId);
  }

  /**
   * Update cart item quantity
   */
  static async update(cartItemId: number, userId: number, quantity: number) {
    await sql`
      UPDATE cart_items
      SET quantity = ${quantity}
      WHERE id = ${cartItemId} AND user_id = ${userId}
    `;

    return this.getByUserId(userId);
  }

  /**
   * Remove item from cart
   */
  static async remove(cartItemId: number, userId: number) {
    await sql`
      DELETE FROM cart_items
      WHERE id = ${cartItemId} AND user_id = ${userId}
    `;

    return this.getByUserId(userId);
  }

  /**
   * Clear entire cart
   */
  static async clear(userId: number) {
    await sql`
      DELETE FROM cart_items
      WHERE user_id = ${userId}
    `;

    return { items: [], total: 0 };
  }
}
