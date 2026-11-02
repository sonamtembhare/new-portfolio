
import "dotenv/config";

const requiredEnv = [
    "DATABASE_URL",
    "JWT_ACCESS_TOKEN_SECRET",
    "JWT_REFRESH_TOKEN_SECRET",
    "ADMIN_EMAIL",
];

for (const key of requiredEnv) {
    if (!process.env[key]) {
        throw new Error(`${key} is missing`);
    }
}

export const env = {
    NODE_ENV: process.env.NODE_ENV ?? "development",
    PORT: Number(process.env.PORT ?? 5000),
    DATABASE_URL: process.env.DATABASE_URL!,
    JWT_ACCESS_TOKEN_SECRET: process.env.JWT_ACCESS_TOKEN_SECRET!,
    JWT_ACCESS_TOKEN_EXPIRY: process.env.JWT_ACCESS_TOKEN_EXPIRY ?? "15m",
    JWT_REFRESH_TOKEN_SECRET: process.env.JWT_REFRESH_TOKEN_SECRET!,
    JWT_REFRESH_TOKEN_EXPIRY: process.env.JWT_REFRESH_TOKEN_EXPIRY ?? "7d",
    ADMIN_EMAIL: process.env.ADMIN_EMAIL!,
    CLIENT_URL: process.env.CLIENT_URL ?? "http://localhost:3000",
};
