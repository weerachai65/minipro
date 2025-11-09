import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import 'dotenv/config';

// Import routes
import { productRoutes } from './routes/productRoutes';
import { authRoutes } from './routes/authRoutes';
import { cartRoutes } from './routes/cartRoutes';
import { orderRoutes } from './routes/orderRoutes';

const app = new Elysia()
  // CORS middleware
  .use(cors({
    origin: 'http://localhost:3000', // Frontend URL
    credentials: true
  }))

  // Global error handler
  .onError(({ code, error, set }) => {
    console.error('Error:', error);

    if (code === 'VALIDATION') {
      set.status = 400;
      return {
        success: false,
        error: 'Validation failed',
        details: error.toString()
      };
    }

    if (code === 'NOT_FOUND') {
      set.status = 404;
      return {
        success: false,
        error: 'Resource not found'
      };
    }

    set.status = 500;
    return {
      success: false,
      error: 'Internal server error',
      message: error.toString()
    };
  })

  // Health check
  .get('/', () => ({
    message: 'GlobalHouse API with PostgreSQL is running!',
    version: '2.0.0',
    database: 'Connected'
  }))

  // Use all routes
  .use(productRoutes)
  .use(authRoutes)
  .use(cartRoutes)
  .use(orderRoutes)

  .listen(8000);

console.log(`
🚀 GlobalHouse Backend API is running!
📍 URL: http://localhost:${app.server?.port}
� Database: PostgreSQL
🔐 Authentication: JWT

�📚 API Endpoints:
   
   🔓 Public:
   - GET    /api/products           (Get all products)
   - GET    /api/products/:id       (Get product by ID)
   - POST   /api/auth/register      (Register user)
   - POST   /api/auth/login         (Login user)
   
   🔒 Protected (requires JWT token):
   - GET    /api/auth/me            (Get current user)
   - GET    /api/cart               (Get cart)
   - POST   /api/cart               (Add to cart)
   - PUT    /api/cart/:id           (Update cart item)
   - DELETE /api/cart/:id           (Remove from cart)
   - DELETE /api/cart               (Clear cart)
   - GET    /api/orders             (Get all orders)
   - GET    /api/orders/:id         (Get order by ID)
   - POST   /api/orders             (Create order)
`);
