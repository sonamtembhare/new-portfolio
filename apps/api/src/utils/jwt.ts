
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

export interface JwtPayload {
    id: number;
    email: string;
}

export const generateAccessToken = (payload: JwtPayload): string => {
    return jwt.sign(payload, env.JWT_ACCESS_TOKEN_SECRET, {
        expiresIn: env.JWT_ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"],
    });
};

export const generateRefreshToken = (payload: JwtPayload): string => {
    return jwt.sign(payload, env.JWT_REFRESH_TOKEN_SECRET, {
        expiresIn: env.JWT_REFRESH_TOKEN_EXPIRY as SignOptions["expiresIn"],
    });
};

export const verifyAccessToken = (token: string): JwtPayload => {
    const decoded = jwt.verify(token, env.JWT_ACCESS_TOKEN_SECRET);

    if (
        typeof decoded === "string" ||
        typeof decoded.id !== "number" ||
        typeof decoded.email !== "string"
    ) {
        throw new Error("Invalid access token payload");
    }

    return {
        id: decoded.id,
        email: decoded.email,
    };
};

export const verifyRefreshToken = (token: string): JwtPayload => {
    const decoded = jwt.verify(token, env.JWT_REFRESH_TOKEN_SECRET);

    if (
        typeof decoded === "string" ||
        typeof decoded.id !== "number" ||
        typeof decoded.email !== "string"
    ) {
        throw new Error("Invalid refresh token payload");
    }

    return {
        id: decoded.id,
        email: decoded.email,
    };
};
