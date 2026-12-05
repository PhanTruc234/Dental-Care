import type { Request, Response, NextFunction } from "express";
import client from "prom-client";

// Dedicated registry so we fully control what is exposed.
export const register = new client.Registry();

// Node/process metrics (event loop lag, heap, GC, CPU, ...).
client.collectDefaultMetrics({ register });

const httpRequestDuration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "Duration of HTTP requests in seconds",
    labelNames: ["method", "route", "status_code"] as const,
    buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
    registers: [register],
});

const httpRequestsTotal = new client.Counter({
    name: "http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code"] as const,
    registers: [register],
});

/**
 * Records duration and count for every request. Uses the matched route
 * pattern (e.g. /api/v1/patients/:patientId) as the label to keep cardinality
 * low; unmatched paths collapse to "unmatched".
 */
export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
    const end = httpRequestDuration.startTimer();
    res.on("finish", () => {
        const matched = req.route?.path as string | undefined;
        const route = matched ? (req.baseUrl || "") + matched : "unmatched";
        const labels = {
            method: req.method,
            route,
            status_code: String(res.statusCode),
        };
        end(labels);
        httpRequestsTotal.inc(labels);
    });
    next();
}

/** Prometheus scrape endpoint handler. */
export async function metricsHandler(_req: Request, res: Response): Promise<void> {
    res.setHeader("Content-Type", register.contentType);
    res.end(await register.metrics());
}
