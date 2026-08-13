import type { Request, Response } from "express";
import { handleAsync } from "@/shared/utils/handleAsync.js";
import { requestContext } from "@/shared/utils/request-context.js";
import { created, ok } from "@/shared/utils/response.js";
import type {
    AddPayrollItemBody, CancelPayrollBody, GeneratePayrollBody, ListPayrollsQuery, PayrollIdParams, PayrollItemIdParams, SalaryQuery, SetSalaryBody,
} from "./payroll.schema.js";
import * as svc from "./payroll.service.js";

export const setSalary = handleAsync(async (req: Request<unknown, unknown, SetSalaryBody>, res: Response) => {
    const { message, salary } = await svc.setBaseSalary(req.user!.id, req.body, requestContext(req));
    created(res, salary, message);
});

export const listSalaries = handleAsync(async (req: Request<unknown, unknown, unknown, SalaryQuery>, res: Response) => {
    ok(res, await svc.listSalaries(req.query.staffId));
});

export const generatePayroll = handleAsync(async (req: Request<unknown, unknown, GeneratePayrollBody>, res: Response) => {
    const result = await svc.generatePayroll(req.user!.id, req.body, requestContext(req));
    created(res, result, result.message);
});

export const listPayrolls = handleAsync(async (req: Request<unknown, unknown, unknown, ListPayrollsQuery>, res: Response) => {
    ok(res, await svc.listPayrolls(req.query));
});

export const getPayroll = handleAsync(async (req: Request<PayrollIdParams>, res: Response) => {
    ok(res, await svc.getPayroll(req.params.payrollId));
});

export const addItem = handleAsync(async (req: Request<PayrollIdParams, unknown, AddPayrollItemBody>, res: Response) => {
    created(res, await svc.addAdjustment(req.user!.id, req.params.payrollId, req.body, requestContext(req)), "Đã thêm khoản");
});

export const removeItem = handleAsync(async (req: Request<PayrollItemIdParams>, res: Response) => {
    ok(res, await svc.removeItem(req.user!.id, req.params.payrollId, req.params.itemId, requestContext(req)), "Đã xoá khoản");
});

export const confirmPayroll = handleAsync(async (req: Request<PayrollIdParams>, res: Response) => {
    ok(res, await svc.confirmPayroll(req.user!.id, req.params.payrollId, requestContext(req)), "Đã chốt bảng lương");
});

export const payPayroll = handleAsync(async (req: Request<PayrollIdParams>, res: Response) => {
    ok(res, await svc.payPayroll(req.user!.id, req.params.payrollId, requestContext(req)), "Đã chi lương");
});

export const cancelPayroll = handleAsync(async (req: Request<PayrollIdParams, unknown, CancelPayrollBody>, res: Response) => {
    ok(res, await svc.cancelPayroll(req.user!.id, req.params.payrollId, req.body.reason, requestContext(req)), "Đã huỷ bảng lương");
});