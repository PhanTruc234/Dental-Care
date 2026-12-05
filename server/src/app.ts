import express from "express";
import {
  globalErrorHandler,
  notFoundHandler,
} from "./shared/middlewares/errorHandler.js";
import { httpLogger } from "./shared/middlewares/httpLogger.js";
import { configureSecurity } from "./shared/configs/security.js";
import { env } from "./shared/configs/dotenv.js";
import { buildOpenApiDocument } from "./shared/openapi/generate.js";
import swaggerUi from "swagger-ui-express";
import { globalLimiter } from "./shared/configs/rate-limit.js";
import { metricsMiddleware, metricsHandler } from "./shared/configs/metrics.js";
import router from "./routes/index.js";
import cookieParser from "cookie-parser";

const app = express();
app.use(httpLogger);
// Record metrics for every request (before the rate limiter, so 429s count too).
app.use(metricsMiddleware);
// Prometheus scrape endpoint — mounted before the limiter so scraping is never throttled.
app.get("/metrics", metricsHandler);
app.use(globalLimiter);
if (env.SWAGGER_ENABLED === "true") {
  const openApiDoc = buildOpenApiDocument();
  app.get("/openapi.json", (_req, res) => res.json(openApiDoc));
  app.use(
    "/api-docs",
    ...swaggerUi.serve,
    swaggerUi.setup(openApiDoc, {
      customSiteTitle: "DentalCare API",
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: "none",
        filter: true,
      },
    }),
  );
}
configureSecurity(app);
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());
app.use("/api/v1", router);
app.get("/api/v1/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});
app.set("trust proxy", 1);
app.use(notFoundHandler);
app.use(globalErrorHandler);
export default app;
