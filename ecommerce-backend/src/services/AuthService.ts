import bcrypt from 'bcryptjs';
import { prisma } from '../shared/prisma.js';
import { HttpError } from '../shared/errorHandler.js';
import { signAccessToken } from '../shared/auth.js';

export class AuthService {
  async register(email: string, password: string, name?: string) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new HttpError(409, 'Email already exists');

    const user = await prisma.user.create({
      data: { email, password: await bcrypt.hash(password, 10), name },
      select: { id: true, email: true, role: true, name: true },
    });

    return {
      user,
      accessToken: signAccessToken(user.id, user.role),
    };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new HttpError(401, 'Invalid credentials');

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new HttpError(401, 'Invalid credentials');

    return {
      user: { id: user.id, email: user.email, role: user.role, name: user.name },
      accessToken: signAccessToken(user.id, user.role),
    };
  }
}
