import { verifyToken } from '../lib/jwt';

/**
 * Authentication middleware for Elysia.js
 * Verifies JWT token from Authorization header
 */
export async function authMiddleware({ headers, set }: any) {
  const authHeader = headers.authorization;

  // Check if Authorization header exists
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    set.status = 401;
    return {
      success: false,
      error: 'Unauthorized - No token provided',
    };
  }

  // Extract token
  const token = authHeader.replace('Bearer ', '');

  // Verify token
  const decoded = verifyToken(token);

  if (!decoded) {
    set.status = 401;
    return {
      success: false,
      error: 'Unauthorized - Invalid or expired token',
    };
  }

  // Return user info to be used in route handlers
  return {
    userId: decoded.userId,
    email: decoded.email,
    role: decoded.role,
  };
}
