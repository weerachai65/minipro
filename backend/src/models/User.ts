import sql from '../lib/db';
import { hashPassword, comparePassword } from '../lib/hash';

export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  role: 'user' | 'admin';
  created_at?: Date;
  updated_at?: Date;
}

export class UserModel {
  /**
   * Get user by email
   */
  static async getByEmail(email: string): Promise<User | null> {
    const [user] = await sql<User[]>`
      SELECT id, email, password_hash as password, role, created_at
      FROM users
      WHERE email = ${email}
    `;
    return user || null;
  }

  /**
   * Get user by ID
   */
  static async getById(id: number): Promise<User | null> {
    const [user] = await sql<User[]>`
      SELECT id, email, password_hash as password, role, created_at
      FROM users
      WHERE id = ${id}
    `;
    return user || null;
  }

  /**
   * Create new user (Register)
   */
  static async create(email: string, password: string, name?: string): Promise<User> {
    const hashedPassword = await hashPassword(password);

    const [user] = await sql<User[]>`
      INSERT INTO users (email, password_hash, role)
      VALUES (${email}, ${hashedPassword}, 'user')
      RETURNING id, email, role, created_at
    `;

    return { ...user, name: name || email.split('@')[0] } as User;
  }

  /**
   * Verify user password (Login)
   */
  static async verifyPassword(email: string, password: string): Promise<User | null> {
    const user = await this.getByEmail(email);

    if (!user) {
      return null;
    }

    const isValid = await comparePassword(password, user.password);

    if (!isValid) {
      return null;
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  }

  /**
   * Update user
   */
  static async update(id: number, data: Partial<Pick<User, 'name' | 'email'>>): Promise<User | null> {
    const [user] = await sql<User[]>`
      UPDATE users
      SET 
        email = COALESCE(${data.email ?? null}, email),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, email, role, created_at, updated_at
    `;
    return user || null;
  }
}
