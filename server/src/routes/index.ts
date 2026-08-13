import { Router } from "express";
import authRoute from "@/modules/auth/auth.route.js";
import specialtyRoute from "@/modules/specialty/specialty.route.js";
import staffRoute from "@/modules/staff/staff.route.js";
import userRoute from "@/modules/user/user.route.js";
import serviceCategoryRoute from "@/modules/service-category/service-category.route.js";
import serviceRoute from "@/modules/service/service.route.js";
import manufacturerRoute from "@/modules/manufacturer/manufacturer.route.js";
import medicineRoute from "@/modules/medicine/medicine.route.js";
import patientRoute from "@/modules/patient/patient.route.js";
import scheduleRoute from "@/modules/schedule/schedule.route.js";
import auditRoute from "@/modules/audit/audit.route.js";
import appointmentRoute from "@/modules/appointment/appointment.route.js";
import portalRoute from "@/modules/portal/portal.route.js";
import publicRoute from "@/modules/public/public.route.js";
import inventoryRoute from "@/modules/inventory/inventory.route.js";
import treatmentRoute from "@/modules/treatment/treatment.route.js";
import invoiceRoute from "@/modules/invoice/invoice.route.js";
import attendanceRoute from "@/modules/attendance/attendance.route.js";
import dashboardRoute from "@/modules/dashboard/dashboard.route.js"
import payrollRoute from "@/modules/payroll/payroll.route.js"
const router = Router()
router.use("/auth", authRoute)
router.use("/users", userRoute);
router.use("/staff", staffRoute);
router.use("/specialties", specialtyRoute);
router.use("/service-categories", serviceCategoryRoute);
router.use("/services", serviceRoute);
router.use("/manufacturers", manufacturerRoute);
router.use("/medicines", medicineRoute);
router.use("/patients", patientRoute)
router.use("/schedules", scheduleRoute);
router.use("/audit-logs", auditRoute);
router.use("/appointments", appointmentRoute);
router.use("/me", portalRoute);
router.use("/public", publicRoute);
router.use("/inventories", inventoryRoute);
router.use("/treatments", treatmentRoute);
router.use("/invoices", invoiceRoute);
router.use("/attendance", attendanceRoute);
router.use("/dashboard", dashboardRoute)
router.use("/payrolls", payrollRoute)
export default router
