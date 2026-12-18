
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
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME!,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY!,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET!,
    SMTP_HOST: process.env.SMTP_HOST?.trim() ?? "",
    SMTP_PORT: Number(process.env.SMTP_PORT ?? 587),
    SMTP_USER: process.env.SMTP_USER?.trim() ?? "",
    SMTP_PASS: process.env.SMTP_PASS ?? "",
    SMTP_FROM: process.env.SMTP_FROM?.trim() ?? "",
};

export const isMailConfigured = Boolean(
    env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
);
