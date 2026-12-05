import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'
import { ROLES } from '@/shared/constants/roles'
import PublicLayout from '@/components/layout/public/PublicLayout'
import AdminLayout from '@/components/layout/admin/AdminLayout'

// Lazy-loaded pages: each becomes its own chunk so the landing page
// no longer ships the admin dashboard, charts and CRUD screens.
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const LoginPage = lazy(() => import('@/features/auth').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('@/features/auth').then((m) => ({ default: m.RegisterPage })))
const PatientsPage = lazy(() => import('@/features/patients').then((m) => ({ default: m.PatientsPage })))
const PatientCreatePage = lazy(() => import('@/features/patients').then((m) => ({ default: m.PatientCreatePage })))
const PatientDetailPage = lazy(() => import('@/features/patients').then((m) => ({ default: m.PatientDetailPage })))
const PatientEditPage = lazy(() => import('@/features/patients').then((m) => ({ default: m.PatientEditPage })))
const SchedulesPage = lazy(() => import('@/features/schedules').then((m) => ({ default: m.SchedulesPage })))
const AppointmentsPage = lazy(() => import('@/features/appointments').then((m) => ({ default: m.AppointmentsPage })))
const MedicinesPage = lazy(() => import('@/features/medicines').then((m) => ({ default: m.MedicinesPage })))
const ManufacturersPage = lazy(() => import('@/features/manufacturers').then((m) => ({ default: m.ManufacturersPage })))
const ServicesPage = lazy(() => import('@/features/services').then((m) => ({ default: m.ServicesPage })))
const ServiceCategoriesPage = lazy(() => import('@/features/service-categories').then((m) => ({ default: m.ServiceCategoriesPage })))
const AuditPage = lazy(() => import('@/features/audit').then((m) => ({ default: m.AuditPage })))
const InventoryPage = lazy(() => import('@/features/inventory').then((m) => ({ default: m.InventoryPage })))
const TreatmentsPage = lazy(() => import('@/features/treatments').then((m) => ({ default: m.TreatmentsPage })))
const TreatmentDetailPage = lazy(() => import('@/features/treatments').then((m) => ({ default: m.TreatmentDetailPage })))
const InvoicesPage = lazy(() => import('@/features/invoices').then((m) => ({ default: m.InvoicesPage })))
const InvoiceDetailPage = lazy(() => import('@/features/invoices').then((m) => ({ default: m.InvoiceDetailPage })))
const StaffPage = lazy(() => import('@/features/staff').then((m) => ({ default: m.StaffPage })))
const StaffCreatePage = lazy(() => import('@/features/staff/pages/StaffCreatePage'))
const StaffEditPage = lazy(() => import('@/features/staff/pages/StaffEditPage').then((m) => ({ default: m.StaffEditPage })))
const AttendancePage = lazy(() => import('@/features/attendance').then((m) => ({ default: m.AttendancePage })))
const DashboardPage = lazy(() => import('@/features/dashboard').then((m) => ({ default: m.DashboardPage })))
const PlaceholderPage = lazy(() => import('@/pages/admin/PlaceholderPage'))
const PayrollPage = lazy(() => import('@/features/payroll').then((m) => ({ default: m.PayrollPage })))
const PayrollDetailPage = lazy(() => import('@/features/payroll').then((m) => ({ default: m.PayrollDetailPage })))

function PageLoader() {
  return (
    <div className="grid min-h-[40vh] place-items-center text-sm text-muted-foreground">
      <div className="size-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
    </div>
  )
}

const sus = (el: ReactNode): ReactNode => <Suspense fallback={<PageLoader />}>{el}</Suspense>

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [{ path: '/', element: sus(<HomePage />) }]
  },
  { path: '/login', element: sus(<LoginPage />) },
  { path: '/register', element: sus(<RegisterPage />) },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: sus(<DashboardPage />) },
          { path: 'appointments', element: sus(<AppointmentsPage />) },
          { path: 'schedules', element: sus(<SchedulesPage />) },
          { path: 'attendance', element: sus(<AttendancePage />) },
          { path: 'patients', element: sus(<PatientsPage />) },
          { path: 'patients/new', element: sus(<PatientCreatePage />) },
          { path: 'patients/:patientId', element: sus(<PatientDetailPage />) },
          { path: 'patients/:patientId/edit', element: sus(<PatientEditPage />) },
          { path: 'treatments', element: sus(<TreatmentsPage />) },
          { path: 'treatments/:treatmentRecordId', element: sus(<TreatmentDetailPage />) },
          { path: 'invoices', element: sus(<InvoicesPage />) },
          { path: 'invoices/:invoiceId', element: sus(<InvoiceDetailPage />) },
          { path: 'inventory', element: sus(<InventoryPage />) },
          {
            element: <RoleRoute allow={[ROLES.ADMIN]} />,
            children: [
              { path: 'medicines', element: sus(<MedicinesPage />) },
              { path: 'manufacturers', element: sus(<ManufacturersPage />) },
              { path: 'services', element: sus(<ServicesPage />) },
              { path: 'service-categories', element: sus(<ServiceCategoriesPage />) },
              { path: 'staff', element: sus(<StaffPage />) },
              { path: 'staff/new', element: sus(<StaffCreatePage />) },
              { path: 'staff/:staffId/edit', element: sus(<StaffEditPage />) },
              { path: 'reports', element: sus(<PlaceholderPage title="Báo cáo" />) },
              { path: 'audit', element: sus(<AuditPage />) },
              { path: 'settings', element: sus(<PlaceholderPage title="Cài đặt" />) },
              { path: 'payrolls', element: sus(<PayrollPage />) },
              { path: 'payrolls/:payrollId', element: sus(<PayrollDetailPage />) },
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
