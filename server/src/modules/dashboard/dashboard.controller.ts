import type { Request, Response } from "express";
import { handleAsync } from "@/shared/utils/handleAsync.js";
import { ok } from "@/shared/utils/response.js";
import * as svc from "./dashboard.service.js";

export const getSummary = handleAsync(async (_req: Request, res: Response) => {
    ok(res, await svc.getSummary(), "Lấy tổng quan thành công");
});