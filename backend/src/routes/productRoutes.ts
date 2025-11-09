import { Elysia, t } from 'elysia';
import { ProductModel } from '../models/Product';

export const productRoutes = new Elysia({ prefix: '/api/products' })
  // Get all products
  .get('/', async () => {
    try {
      const products = await ProductModel.getAll();
      return {
        success: true,
        data: products,
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch products',
      };
    }
  })

  // Get product by ID
  .get('/:id', async ({ params, set }) => {
    try {
      const product = await ProductModel.getById(Number(params.id));

      if (!product) {
        set.status = 404;
        return {
          success: false,
          error: 'Product not found',
        };
      }

      return {
        success: true,
        data: product,
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to fetch product',
      };
    }
  })

  // Get products by category
  .get('/category/:category', async ({ params }) => {
    try {
      const products = await ProductModel.getByCategory(params.category);
      return {
        success: true,
        data: products,
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch products',
      };
    }
  })

  // Create new product
  .post('/', async ({ body, set }) => {
    try {
      console.log('📦 Creating product with data:', body);
      const product = await ProductModel.create(body as any);
      console.log('✅ Product created successfully:', product);
      set.status = 201;
      return {
        success: true,
        data: product,
      };
    } catch (error) {
      console.error('❌ Failed to create product:', error);
      set.status = 500;
      return {
        success: false,
        error: 'Failed to create product',
        details: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }, {
    body: t.Object({
      name: t.String(),
      price: t.Number(),
      category: t.String(),
      image: t.String(),
      description: t.String(),
      stock: t.Number(),
    }),
  })

  // Update product
  .put('/:id', async ({ params, body, set }) => {
    try {
      const product = await ProductModel.update(Number(params.id), body as any);
      
      if (!product) {
        set.status = 404;
        return {
          success: false,
          error: 'Product not found',
        };
      }

      return {
        success: true,
        data: product,
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to update product',
      };
    }
  }, {
    body: t.Partial(t.Object({
      name: t.String(),
      price: t.Number(),
      category: t.String(),
      image: t.String(),
      description: t.String(),
      stock: t.Number(),
    })),
  })

  // Delete product
  .delete('/:id', async ({ params, set }) => {
    try {
      const deleted = await ProductModel.delete(Number(params.id));
      
      if (!deleted) {
        set.status = 404;
        return {
          success: false,
          error: 'Product not found',
        };
      }

      return {
        success: true,
        message: 'Product deleted successfully',
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to delete product',
      };
    }
  });
