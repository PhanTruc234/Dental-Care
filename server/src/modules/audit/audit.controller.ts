import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { ok } from "../../shared/utils/response.js";
import type { ListAuditLogsQuery } from "./audit.schema.js";
import * as svc from "./audit.service.js";

export const listAuditLogs = handleAsync(
    async (req: Request<unknown, unknown, unknown, ListAuditLogsQuery>, res: Response) => {
        ok(res, await svc.listAuditLogs(req.query));
    },
);
