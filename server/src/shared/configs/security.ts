import cors from 'cors';
import helmet from "helmet";
import type { Express } from "express";
import { env } from "./dotenv.js";

const allowedOrigins = (env.CLIENT_URL || "http://localhost:5173").split(",").map((origin) => origin.trim());
const privateDevelopmentOrigin =
    /^http:\/\/(?:localhost|127\.0\.0\.1|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})(?::\d+)?$/;

const isAllowedOrigin = (origin: string) =>
    allowedOrigins.includes(origin)
    || (env.NODE_ENV !== "production" && privateDevelopmentOrigin.test(origin));

export const configureSecurity = (app: Express) => {
    app.use(
        helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    scriptSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", 'data:', 'https:'],
                },
            },
            crossOriginEmbedderPolicy: false,
        })
    );
    app.use(
        cors({
            origin: (origin, callback) => {
                if (!origin || isAllowedOrigin(origin)) {
                    callback(null, true);
                } else {
                    callback(new Error(`Origin ${origin} not allowed by CORS`));
                }
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization'],
        })
    );
};
