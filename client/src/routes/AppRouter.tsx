import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'
import { ROLES } from '@/shared/constants/roles'
import PublicLayout from '@/components/layout/public/PublicLayout'
import AdminLayout from '@/components/layout/admin/AdminLayout'
import HomePage from '@/pages/public/HomePage'
import { LoginPage, RegisterPage } from '@/features/auth'
import {
  PatientsPage, PatientCreatePage, PatientDetailPage, PatientEditPage,
} from '@/features/patients'
import { SchedulesPage } from '@/features/schedules'
import { AppointmentsPage } from '@/features/appointments'
import { MedicinesPage } from '@/features/medicines'
import { ManufacturersPage } from '@/features/manufacturers'
import { ServicesPage } from '@/features/services'
import { ServiceCategoriesPage } from '@/features/service-categories'
import { AuditPage } from '@/features/audit'
import { InventoryPage } from '@/features/inventory'
import { TreatmentsPage, TreatmentDetailPage } from '@/features/treatments'
import { InvoicesPage, InvoiceDetailPage } from '@/features/invoices'
import { StaffPage } from '@/features/staff'
import StaffCreatePage from '@/features/staff/pages/StaffCreatePage'
import { StaffEditPage } from '@/features/staff/pages/StaffEditPage'
import { AttendancePage } from '@/features/attendance'
import { DashboardPage } from '@/features/dashboard'
import PlaceholderPage from '@/pages/admin/PlaceholderPage'
import { PayrollDetailPage, PayrollPage } from '@/features/payroll'
const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [{ path: '/', element: <HomePage /> }]
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'appointments', element: <AppointmentsPage /> },
          { path: 'schedules', element: <SchedulesPage /> },
          { path: 'attendance', element: <AttendancePage /> },
          { path: 'patients', element: <PatientsPage /> },
          { path: 'patients/new', element: <PatientCreatePage /> },
          { path: 'patients/:patientId', element: <PatientDetailPage /> },
          { path: 'patients/:patientId/edit', element: <PatientEditPage /> },
          { path: 'treatments', element: <TreatmentsPage /> },
          { path: 'treatments/:treatmentRecordId', element: <TreatmentDetailPage /> },
          { path: 'invoices', element: <InvoicesPage /> },
          { path: 'invoices/:invoiceId', element: <InvoiceDetailPage /> },
          { path: 'inventory', element: <InventoryPage /> },
          {
            element: <RoleRoute allow={[ROLES.ADMIN]} />,
            children: [
              { path: 'medicines', element: <MedicinesPage /> },
              { path: 'manufacturers', element: <ManufacturersPage /> },
              { path: 'services', element: <ServicesPage /> },
              { path: 'service-categories', element: <ServiceCategoriesPage /> },
              { path: 'staff', element: <StaffPage /> },
              { path: 'staff/new', element: <StaffCreatePage /> },
              { path: 'staff/:staffId/edit', element: <StaffEditPage /> },
              { path: 'reports', element: <PlaceholderPage title="Báo cáo" /> },
              { path: 'audit', element: <AuditPage /> },
              { path: 'settings', element: <PlaceholderPage title="Cài đặt" /> },
              { path: 'payrolls', element: <PayrollPage /> },
              { path: 'payrolls/:payrollId', element: <PayrollDetailPage /> },
            ],
          },
        ],
      },
    ],
  },

  { path: '*', element: <div className="p-10 text-center">404 — Không tìm thấy trang</div> },
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}
