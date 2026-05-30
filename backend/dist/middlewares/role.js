"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeRole = void 0;
const User_1 = require("../models/User");
const authorizeRole = (allowedRoles) => {
    return (req, res, next) => {
        const userRole = req.user?.role;
        if (!userRole) {
            res.status(401).json({ message: 'Role not found in token' });
            return;
        }
        // Admin has access to everything
        if (userRole === User_1.Role.ADMIN) {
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
exports.authorizeRole = authorizeRole;
