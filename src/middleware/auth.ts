import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../types/auth.types.js';
import { AppError } from '../utils/AppError.js';
import { ACCESS_TOKEN_COOKIE } from '../utils/cookies.js';
import { verifyAccessToken } from '../utils/jwt.js';

/**
 * Verifies JWT access token from HTTP-only cookie or Authorization header.
 */
export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const cookieToken = req.cookies?.[ACCESS_TOKEN_COOKIE] as string | undefined;
  const authHeader = req.header('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : undefined;

  const token = cookieToken || bearerToken;
  if (!token) {
    next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    if (payload.type !== 'access') {
      next(new AppError('Invalid token type', 401, 'UNAUTHORIZED'));
      return;
    }

    req.user = {
      userId: payload.userId,
      role: payload.role,
      branchId: payload.branchId,
      sessionId: payload.sessionId,
    };
    next();
  } catch {
    next(new AppError('Invalid or expired session', 401, 'UNAUTHORIZED'));
  }
}

/**
 * Restricts route access to users holding one of the allowed roles.
 */
export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          'You do not have permission to perform this action',
          403,
          'FORBIDDEN',
        ),
      );
      return;
    }

    next();
  };
}

/**
 * Enforces branch-level isolation. SUPER_ADMIN can access all branches;
 * branch-scoped staff must match the target branchId.
 */
export function requireBranchAccess(
  resolveBranchId: (req: Request) => string | undefined,
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }

    if (req.user.role === 'SUPER_ADMIN') {
      next();
      return;
    }

    const targetBranchId = resolveBranchId(req);
    if (!targetBranchId || req.user.branchId !== targetBranchId) {
      next(
        new AppError(
          'Access restricted to your assigned branch',
          403,
          'BRANCH_ACCESS_DENIED',
        ),
      );
      return;
    }

    next();
  };
}
