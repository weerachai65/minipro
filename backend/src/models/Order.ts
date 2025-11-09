import sql from '../lib/db';

export interface Order {
  id: number;
  user_id: number;
  total: number;
  status: 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';
  created_at?: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  created_at?: Date;
}

export class OrderModel {
  /**
   * Get all orders for a user
   */
  static async getByUserId(userId: number) {
    const orders = await sql<Order[]>`
      SELECT * FROM orders
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;

    return orders;
  }

  /**
   * Get order by ID with items
   */
  static async getById(orderId: number, userId: number) {
    const [order] = await sql<Order[]>`
      SELECT * FROM orders
      WHERE id = ${orderId} AND user_id = ${userId}
    `;

    if (!order) {
      return null;
    }

    const items = await sql<any[]>`
      SELECT 
        oi.*,
        p.name as product_name,
        p.image as product_image,
        p.category as product_category
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ${orderId}
    `;

    return {
      ...order,
      items: items.map(item => ({
        id: item.id,
        order_id: item.order_id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: Number(item.price),
        product: {
          name: item.product_name,
          image: item.product_image,
          category: item.product_category,
        },
      })),
    };
  }

  /**
   * Create order from cart
   */
  static async create(userId: number, cartItems: any[], total: number) {
    // Start transaction
    return await sql.begin(async (sql) => {
      // 1. Create order
      const [order] = await sql<Order[]>`
        INSERT INTO orders (user_id, total, status)
        VALUES (${userId}, ${total}, 'pending')
        RETURNING *
      `;

      // 2. Create order items and update stock
      for (const item of cartItems) {
        // Insert order item
        await sql`
          INSERT INTO order_items (order_id, product_id, quantity, price)
          VALUES (${order.id}, ${item.product_id}, ${item.quantity}, ${item.product.price})
        `;

        // Update product stock
        await sql`
          UPDATE products
          SET stock = stock - ${item.quantity}
          WHERE id = ${item.product_id} AND stock >= ${item.quantity}
        `;
      }

      // 3. Clear cart
      await sql`
        DELETE FROM cart_items
        WHERE user_id = ${userId}
      `;

      return order;
    });
  }

  /**
   * Update order status
   */
  static async updateStatus(orderId: number, userId: number, status: Order['status']) {
    const [order] = await sql<Order[]>`
      UPDATE orders
      SET status = ${status}
      WHERE id = ${orderId} AND user_id = ${userId}
      RETURNING *
    `;

    return order || null;
  }
}
