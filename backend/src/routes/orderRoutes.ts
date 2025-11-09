import { Elysia, t } from 'elysia';
import { OrderModel } from '../models/Order';
import { CartModel } from '../models/Cart';
import { authMiddleware } from '../middleware/auth';

export const orderRoutes = new Elysia({ prefix: '/api/orders' })
  // Get all orders (Protected)
  .get('/', async ({ headers, set }) => {
    const authResult = await authMiddleware({ headers, set });
    if ('error' in authResult) return authResult;

    try {
      const orders = await OrderModel.getByUserId(authResult.userId);

      return {
        success: true,
        data: orders,
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to fetch orders',
      };
    }
  })

  // Get order by ID (Protected)
  .get('/:id', async ({ params, headers, set }) => {
    const authResult = await authMiddleware({ headers, set });
    if ('error' in authResult) return authResult;

    try {
      const order = await OrderModel.getById(Number(params.id), authResult.userId);

      if (!order) {
        set.status = 404;
        return {
          success: false,
          error: 'Order not found',
        };
      }

      return {
        success: true,
        data: order,
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to fetch order',
      };
    }
  })

  // Create order from cart (Protected)
  .post('/', async ({ headers, set }) => {
    const authResult = await authMiddleware({ headers, set });
    if ('error' in authResult) return authResult;

    try {
      // Get cart items
      const cart = await CartModel.getByUserId(authResult.userId);

      if (cart.items.length === 0) {
        set.status = 400;
        return {
          success: false,
          error: 'Cart is empty',
        };
      }

      // Create order
      const order = await OrderModel.create(
        authResult.userId,
        cart.items,
        cart.total
      );

      return {
        success: true,
        data: order,
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to create order',
      };
    }
  })

  // Update order status (Protected)
  .put(
    '/:id/status',
    async ({ params, body, headers, set }) => {
      const authResult = await authMiddleware({ headers, set });
      if ('error' in authResult) return authResult;

      try {
        const { status } = body;
        const order = await OrderModel.updateStatus(
          Number(params.id),
          authResult.userId,
          status
        );

        if (!order) {
          set.status = 404;
          return {
            success: false,
            error: 'Order not found',
          };
        }

        return {
          success: true,
          data: order,
        };
      } catch (error) {
        set.status = 500;
        return {
          success: false,
          error: 'Failed to update order status',
        };
      }
    },
    {
      body: t.Object({
        status: t.Union([
          t.Literal('pending'),
          t.Literal('confirmed'),
          t.Literal('shipping'),
          t.Literal('delivered'),
          t.Literal('cancelled'),
        ]),
      }),
    }
  );
