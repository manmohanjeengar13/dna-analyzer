import { prisma } from '../lib/prisma';
import { encrypt, decrypt } from '../lib/crypto';
import crypto from 'crypto';
import type { User } from '@prisma/client';

const SESSION_TTL_DAYS = 30;
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!;

/**
 * Create a new session token for a user.
 */
export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86400 * 1000);

  await prisma.session.create({ data: { userId, token, expiresAt } });
  return token;
}

/**
 * Validate a session token and return the associated user.
 * Returns null if invalid or expired.
 */
export async function validateSession(token: string): Promise<User | null> {
  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

/**
 * Delete a session (logout).
 */
export async function deleteSession(token: string): Promise<void> {
  await prisma.session.deleteMany({ where: { token } });
}

/**
 * Upsert a GitHub OAuth user and return the user + fresh session token.
 */
export async function upsertGithubUser(params: {
  githubLogin: string;
  email: string;
  name: string;
  avatarUrl: string;
  githubToken: string;
}): Promise<{ user: User; sessionToken: string }> {
  const encryptedToken = encrypt(params.githubToken, ENCRYPTION_KEY);

  const user = await prisma.user.upsert({
    where: { email: params.email },
    update: {
      name: params.name,
      avatarUrl: params.avatarUrl,
      githubLogin: params.githubLogin,
      githubToken: encryptedToken,
    },
    create: {
      email: params.email,
      name: params.name,
      avatarUrl: params.avatarUrl,
      githubLogin: params.githubLogin,
      githubToken: encryptedToken,
    },
  });

  const sessionToken = await createSession(user.id);
  return { user, sessionToken };
}

/**
 * Retrieve and decrypt a user's GitHub token.
 * Returns null if the user has no token.
 */
export function getDecryptedGithubToken(user: User): string | null {
  if (!user.githubToken) return null;
  return decrypt(user.githubToken, ENCRYPTION_KEY);
}
