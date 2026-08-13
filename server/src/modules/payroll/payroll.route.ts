import { Router } from "express";
import { Role } from "@/generated/prisma/enums.js";
import { verifyUser } from "@/shared/middlewares/auth.middleware.js";
import { requireRole } from "@/shared/middlewares/permission.middleware.js";
import { validate } from "@/shared/middlewares/validate.js";
import * as ctrl from "./payroll.controller.js";
import {
    AddPayrollItemBody, CancelPayrollBody, GeneratePayrollBody, ListPayrollsQuery,
    PayrollIdParams, PayrollItemIdParams, SalaryQuery, SetSalaryBody,
} from "./payroll.schema.js";

const router = Router();
router.use(verifyUser);
const admin = requireRole(Role.ADMIN);

router.post("/salaries", admin, validate({ body: SetSalaryBody }), ctrl.setSalary);
router.get("/salaries", admin, validate({ query: SalaryQuery }), ctrl.listSalaries);

router.post("/generate", admin, validate({ body: GeneratePayrollBody }), ctrl.generatePayroll);
router.get("/", admin, validate({ query: ListPayrollsQuery }), ctrl.listPayrolls);
router.get("/:payrollId", admin, validate({ params: PayrollIdParams }), ctrl.getPayroll);
router.post("/:payrollId/items", admin, validate({ params: PayrollIdParams, body: AddPayrollItemBody }), ctrl.addItem);
router.delete("/:payrollId/items/:itemId", admin, validate({ params: PayrollItemIdParams }), ctrl.removeItem);
router.post("/:payrollId/confirm", admin, validate({ params: PayrollIdParams }), ctrl.confirmPayroll);
router.post("/:payrollId/pay", admin, validate({ params: PayrollIdParams }), ctrl.payPayroll);
router.post("/:payrollId/cancel", admin, validate({ params: PayrollIdParams, body: CancelPayrollBody }), ctrl.cancelPayroll);

export default router;