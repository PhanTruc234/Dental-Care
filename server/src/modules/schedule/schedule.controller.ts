import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { created, ok } from "../../shared/utils/response.js";
import { requestContext } from "../../shared/utils/request-context.js";
import type {
    BulkCreateScheduleBody, CopySchedulesBody, CreateScheduleBody, ListSchedulesQuery,
    ScheduleIdParams, UpdateScheduleBody,
} from "./schedule.schema.js";
import * as svc from "./schedule.service.js";

export const listSchedules = handleAsync(
    async (req: Request<unknown, unknown, unknown, ListSchedulesQuery>, res: Response) => {
        ok(res, await svc.listSchedules(req.user!.id, req.user!.role, req.query));
    },
);

export const getSchedule = handleAsync(
    async (req: Request<ScheduleIdParams>, res: Response) => {
        ok(res, await svc.getSchedule(req.user!.id, req.user!.role, req.params));
    },
);

export const createSchedule = handleAsync(
    async (req: Request<unknown, unknown, CreateScheduleBody>, res: Response) => {
        const { message, schedule } = await svc.createSchedule(req.user!.id, req.body, requestContext(req));
        created(res, schedule, message);
    },
);

export const bulkCreateSchedules = handleAsync(
    async (req: Request<unknown, unknown, BulkCreateScheduleBody>, res: Response) => {
        const { message, result } = await svc.bulkCreateSchedules(req.user!.id, req.body, requestContext(req));
        created(res, result, message);
    },
);

export const updateSchedule = handleAsync(
    async (req: Request<ScheduleIdParams, unknown, UpdateScheduleBody>, res: Response) => {
        const { message, schedule } = await svc.updateSchedule(req.user!.id, req.params, req.body, requestContext(req));
        ok(res, schedule, message);
    },
);

export const deleteSchedule = handleAsync(
    async (req: Request<ScheduleIdParams>, res: Response) => {
        const { message } = await svc.deleteSchedule(req.user!.id, req.params, requestContext(req));
        ok(res, undefined, message);
    },
);
export const copySchedules = handleAsync(
    async (req: Request<unknown, unknown, CopySchedulesBody>, res: Response) => {
        const { message, result } = await svc.copySchedules(req.user!.id, req.body, requestContext(req));
        ok(res, result, message);
    },
);
