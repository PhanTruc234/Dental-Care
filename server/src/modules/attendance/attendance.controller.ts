import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { ok } from "../../shared/utils/response.js";
import { requestContext } from "../../shared/utils/request-context.js";
import type {
    CheckAttendanceBody,
    ListAttendanceQuery,
    MyAttendanceQuery,
} from "./attendance.schema.js";
import * as service from "./attendance.service.js";

export const createQrToken = handleAsync(async (req: Request, res: Response) => {
    ok(res, service.createQrToken(req.user!.id), "Đã tạo mã QR chấm công");
});

export const checkAttendance = handleAsync(
    async (req: Request<unknown, unknown, CheckAttendanceBody>, res: Response) => {
        const { message, result } = await service.checkAttendance(
            req.user!.id,
            req.body,
            requestContext(req),
        );
        ok(res, result, message);
    },
);

export const getMyToday = handleAsync(async (req: Request, res: Response) => {
    ok(res, await service.getMyToday(req.user!.id));
});

export const listMine = handleAsync(
    async (req: Request<unknown, unknown, unknown, MyAttendanceQuery>, res: Response) => {
        ok(res, await service.listMyAttendance(req.user!.id, req.query));
    },
);

export const listAttendance = handleAsync(
    async (req: Request<unknown, unknown, unknown, ListAttendanceQuery>, res: Response) => {
        ok(res, await service.listAttendance(req.query));
    },
);
