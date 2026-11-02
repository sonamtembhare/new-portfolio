
import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { env } from "../config/env";

export interface AuthRequest extends Request {
    user?: {
        id: number;
        email: string;
    };
}

export const authMiddleware = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({
            success: false,
            message: "Authorization token is required",
        });
        return;
    }

    const token = authHeader.split(" ")[1];

    try {
        req.user = verifyAccessToken(token);
        next();
    } catch {
        res.status(401).json({
            success: false,
            message: "Invalid or expired access token",
        });
    }
};

export const adminMiddleware = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    if (
        !req.user ||
        req.user.email.toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()
    ) {
        res.status(403).json({
            success: false,
            message: "Admin access required",
        });
        return;
    }

    next();
};
