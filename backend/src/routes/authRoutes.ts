import { Elysia, t } from 'elysia';
import { UserModel } from '../models/User';
import { generateToken } from '../lib/jwt';
import { authMiddleware } from '../middleware/auth';

export const authRoutes = new Elysia({ prefix: '/api/auth' })
  // Register
  .post(
    '/register',
    async ({ body, set }) => {
      try {
        const { email, password, name } = body;

        console.log('📝 Register attempt:', { email, name });

        // Check if user already exists
        const existingUser = await UserModel.getByEmail(email);
        if (existingUser) {
          console.log('❌ Email already exists:', email);
          set.status = 400;
          return {
            success: false,
            error: 'Email already exists',
          };
        }

        // Create user
        console.log('👤 Creating user...');
        const user = await UserModel.create(email, password, name);
        console.log('✅ User created:', user.id);

        // Generate token
        const token = generateToken({
          userId: user.id,
          email: user.email,
          role: user.role,
        });

        return {
          success: true,
          data: {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            },
            token,
          },
        };
      } catch (error) {
        console.error('💥 Register error:', error);
        set.status = 500;
        return {
          success: false,
          error: 'Failed to register user',
        };
      }
    },
    {
      body: t.Object({
        email: t.String({ format: 'email' }),
        password: t.String({ minLength: 6 }),
        name: t.String({ minLength: 2 }),
      }),
    }
  )

  // Login
  .post(
    '/login',
    async ({ body, set }) => {
      try {
        const { email, password } = body;

        // Verify user
        const user = await UserModel.verifyPassword(email, password);

        if (!user) {
          set.status = 401;
          return {
            success: false,
            error: 'Invalid email or password',
          };
        }

        // Generate token
        const token = generateToken({
          userId: user.id,
          email: user.email,
          role: user.role,
        });

        return {
          success: true,
          data: {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            },
            token,
          },
        };
      } catch (error) {
        set.status = 500;
        return {
          success: false,
          error: 'Failed to login',
        };
      }
    },
    {
      body: t.Object({
        email: t.String({ format: 'email' }),
        password: t.String(),
      }),
    }
  )

  // Get current user (Protected)
  .get('/me', async ({ headers, set }) => {
    const authResult = await authMiddleware({ headers, set });

    if ('error' in authResult) {
      return authResult;
    }

    try {
      const user = await UserModel.getById(authResult.userId);

      if (!user) {
        set.status = 404;
        return {
          success: false,
          error: 'User not found',
        };
      }

      return {
        success: true,
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    } catch (error) {
      set.status = 500;
      return {
        success: false,
        error: 'Failed to fetch user',
      };
    }
  });
