import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { Role } from '../models/User';

export const authorizeRole = (allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const userRole = req.user?.role as Role;

    if (!userRole) {
      res.status(401).json({ message: 'Role not found in token' });
      return;
    }

    // Admin has access to everything
    if (userRole === Role.ADMIN) {
      next();
      return;
    }

    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({ message: 'Access denied: insufficient permissions' });
      return;
    }

    next();
  };
};
