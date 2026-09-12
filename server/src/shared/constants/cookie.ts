import { env } from "../configs/dotenv.js";

export const COOKIE_DEFAULTS = {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "lax" as const,
    path: "/",
};