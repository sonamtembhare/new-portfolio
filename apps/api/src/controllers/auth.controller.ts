
import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { env } from "../config/env";
import {
    createUser,
    findUserByEmail,
} from "../models/user.model";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
} from "../utils/jwt";

// Register Admin
export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, email, password } = req.body;

        // Only the configured admin email can register
        if (
            typeof email !== "string" ||
            email.trim().toLowerCase() !==
            env.ADMIN_EMAIL.trim().toLowerCase()
        ) {
            return res.status(403).json({
                success: false,
                message: "Registration is restricted",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await findUserByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await createUser({
            name,
            email: normalizedEmail,
            password: hashedPassword,
        });

        const payload = {
            id: user.id,
            email: user.email,
        };

        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload);

        return res.status(201).json({
            success: true,
            message: "Admin registration successful",
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
                accessToken,
                refreshToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Login
export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await findUserByEmail(normalizedEmail);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const payload = {
            id: user.id,
            email: user.email,
        };

        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
                accessToken,
                refreshToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Refresh Access Token
export const refreshAccessToken = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { refreshToken } = req.body;

        if (
            typeof refreshToken !== "string" ||
            !refreshToken.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Refresh token is required",
            });
        }

        const payload = verifyRefreshToken(refreshToken);

        const user = await findUserByEmail(payload.email);

        if (!user || user.id !== payload.id) {
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token",
            });
        }

        const accessToken = generateAccessToken({
            id: user.id,
            email: user.email,
        });

        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully",
            data: {
                accessToken,
            },
        });
    } catch (error) {
        if (
            error instanceof Error &&
            (
                error.name === "JsonWebTokenError" ||
                error.name === "TokenExpiredError" ||
                error.name === "NotBeforeError"
            )
        ) {
            return res.status(401).json({
                success: false,
                message:
                    error.name === "TokenExpiredError"
                        ? "Refresh token expired. Please login again."
                        : "Invalid refresh token",
            });
        }

        next(error);
    }
};
