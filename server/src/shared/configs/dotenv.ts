import dotenv from "dotenv";
import type { SignOptions } from "jsonwebtoken";

dotenv.config();
type ExpiresIn = SignOptions["expiresIn"];

const IS_PROD = (process.env.NODE_ENV || "development") === "production";

/**
 * Returns a required secret from the environment.
 * - Production: throws at startup if missing/too short (fail-fast) so the app
 *   never silently runs on a hardcoded default secret.
 * - Development: falls back to a clearly insecure placeholder with a warning,
 *   so local setup stays frictionless.
 */
function requireSecret(name: string, minLength = 16): string {
    const value = process.env[name];
    if (value && value.length >= minLength) return value;
    if (IS_PROD) {
        throw new Error(
            `[config] ${name} is missing or shorter than ${minLength} chars. ` +
            `Set a strong ${name} environment variable before starting in production.`,
        );
    }
    console.warn(
        `[config] ${name} not set — using an INSECURE development fallback. Never use this in production.`,
    );
    return `dev-insecure-${name.toLowerCase()}`;
}

if (IS_PROD && !process.env.DATABASE_URL) {
    throw new Error("[config] DATABASE_URL is required in production.");
}

const JWT_SECRET = requireSecret("JWT_SECRET");
const REFRESH_TOKEN_SECRET = requireSecret("REFRESH_TOKEN_SECRET");

export const env = {
    NODE_ENV: process.env.NODE_ENV || "development",
    SWAGGER_ENABLED: process.env.SWAGGER_ENABLED || "false",
    PORT: process.env.PORT || "3000",
    COOKIE_SECURE: process.env.COOKIE_SECURE === "true",
    LOG_LEVEL: process.env.LOG_LEVEL || "info",
    JWT_SECRET,
    JWT_EXPIRES_IN: (process.env.JWT_EXPIRES_IN || "15m") as ExpiresIn,
    REFRESH_TOKEN_SECRET,
    REFRESH_TOKEN_EXPIRES_IN: (process.env.REFRESH_TOKEN_EXPIRES_IN ||
        "7d") as ExpiresIn,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
    GOOGLE_SECRET: process.env.GOOGLE_SECRET || "",
    SMTP_HOST: process.env.SMTP_HOST || "smtp.gmail.com",
    SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
    SMTP_USER: process.env.SMTP_USER || "",
    SMTP_PASS: process.env.SMTP_PASS || "",
    SMTP_FROM: process.env.SMTP_FROM || "",
    SUPPORT_EMAIL: process.env.SUPPORT_EMAIL || process.env.SMTP_USER || "",
    APP_NAME: process.env.APP_NAME || "DentalCare",
    CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
    APP_URL: process.env.APP_URL || "http://localhost:5173",
    DATABASE_URL: process.env.DATABASE_URL,
    SEED_ADMIN_EMAIL: process.env.SEED_ADMIN_EMAIL || "",
    SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD || "",
    SEED_ADMIN_NAME: process.env.SEED_ADMIN_NAME || "Quản trị viên",
    MINIO_ENDPOINT: process.env.MINIO_ENDPOINT || "localhost",
    MINIO_PORT: process.env.MINIO_PORT,
    MINIO_USE_SSL: process.env.MINIO_USE_SSL,
    MINIO_ACCESS_KEY: process.env.MINIO_ACCESS_KEY,
    MINIO_SECRET_KEY: process.env.MINIO_SECRET_KEY,
    MINIO_BUCKET: process.env.MINIO_BUCKET || "dental-attachments",
    PAYOS_CLIENT_ID: process.env.PAYOS_CLIENT_ID || "e",
    PAYOS_API_KEY: process.env.PAYOS_API_KEY || "e",
    PAYOS_CHECKSUM_KEY: process.env.PAYOS_CHECKSUM_KEY || "d",
    PAYOS_RETURN_URL:
        process.env.PAYOS_RETURN_URL || "http://localhost:5173/payment/success",
    PAYOS_CANCEL_URL:
        process.env.PAYOS_CANCEL_URL || "http://localhost:5173/payment/cancel",
    CLINIC_NAME: process.env.CLINIC_NAME || "PHÒNG KHÁM NHA KHOA DENTALCARE",
    CLINIC_ADDRESS: process.env.CLINIC_ADDRESS || "256 Đặng Tiến Đông",
    CLINIC_PHONE: process.env.CLINIC_PHONE || "0396205534",
    APPOINTMENT_REMINDER_HOURS:
        Number(process.env.APPOINTMENT_REMINDER_HOURS) || 24,
    ATTENDANCE_QR_SECRET:
        process.env.ATTENDANCE_QR_SECRET || JWT_SECRET,
    ATTENDANCE_QR_EXPIRES_MINUTES: Number(process.env.ATTENDANCE_QR_EXPIRES_MINUTES) || 15,
    ATTENDANCE_EARLY_CHECK_IN_MINUTES:
        Number(process.env.ATTENDANCE_EARLY_CHECK_IN_MINUTES) || 60,
    ATTENDANCE_CHECK_OUT_WINDOW_MINUTES:
        Number(process.env.ATTENDANCE_CHECK_OUT_WINDOW_MINUTES) || 10,
    ATTENDANCE_DUPLICATE_SCAN_SECONDS:
        Number(process.env.ATTENDANCE_DUPLICATE_SCAN_SECONDS) || 120,
};
