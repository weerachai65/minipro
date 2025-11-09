import { Elysia, t } from 'elysia';
import { CartModel } from '../models/Cart';
import { authMiddleware } from '../middleware/auth';

export const cartRoutes = new Elysia({ prefix: '/api/cart' })
  // Get cart (Protected)
  .get('/', async ({ headers, set }) => {
    const authResult = await authMiddleware({ headers, set });
    if ('error' in authResult) return authResult;

    try {
      const cart = await CartModel.getByUserId(authResult.userId);
      return {
        success: true,
        data: cart,
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to fetch cart',
      };
    }
  })

  // Add to cart (Protected)
  .post(
    '/',
    async ({ body, headers, set }) => {
      const authResult = await authMiddleware({ headers, set });
      if ('error' in authResult) return authResult;

      try {
        const { productId, quantity } = body;
        const cart = await CartModel.add(authResult.userId, productId, quantity);

        return {
          success: true,
          data: cart,
        };
      } catch (error) {
        set.status = 500;
        return {
          success: false,
          error: 'Failed to add to cart',
        };
      }
    },
    {
      body: t.Object({
        productId: t.Number(),
        quantity: t.Number({ minimum: 1 }),
      }),
    }
  )

  // Update cart item (Protected)
  .put(
    '/:id',
    async ({ params, body, headers, set }) => {
      const authResult = await authMiddleware({ headers, set });
      if ('error' in authResult) return authResult;

      try {
        const { quantity } = body;
        const cart = await CartModel.update(
          Number(params.id),
          authResult.userId,
          quantity
        );

        return {
          success: true,
          data: cart,
        };
      } catch (error) {
        set.status = 500;
        return {
          success: false,
          error: 'Failed to update cart',
        };
      }
    },
    {
      body: t.Object({
        quantity: t.Number({ minimum: 1 }),
      }),
    }
  )

  // Remove from cart (Protected)
  .delete('/:id', async ({ params, headers, set }) => {
    const authResult = await authMiddleware({ headers, set });
    if ('error' in authResult) return authResult;

    try {
      const cart = await CartModel.remove(Number(params.id), authResult.userId);

      return {
        success: true,
        data: cart,
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to remove from cart',
      };
    }
  })

  // Clear cart (Protected)
  .delete('/', async ({ headers, set }) => {
    const authResult = await authMiddleware({ headers, set });
    if ('error' in authResult) return authResult;

    try {
      const cart = await CartModel.clear(authResult.userId);

      return {
        success: true,
        data: cart,
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to clear cart',
      };
    }
  });
