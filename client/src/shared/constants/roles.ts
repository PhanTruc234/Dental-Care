import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard, CalendarDays, CalendarClock, Users, Stethoscope, ReceiptText,
  Boxes, Pill, Factory, Tag, FolderTree, UserCog, BarChart3, ScrollText, Settings,
  ScanQrCode,
  Wallet,
} from 'lucide-react'
export const ROLES = {
  ADMIN: 'ADMIN',
  DENTIST: 'DENTIST',
  RECEPTIONIST: 'RECEPTIONIST',
  ASSISTANT: 'ASSISTANT',
  PATIENT: 'PATIENT',
} as const
export type Role = (typeof ROLES)[keyof typeof ROLES]

export const STAFF_ROLES: Role[] = [ROLES.ADMIN, ROLES.DENTIST, ROLES.RECEPTIONIST, ROLES.ASSISTANT]
export const isStaff = (role: Role) => STAFF_ROLES.includes(role)

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Quản trị viên',
  DENTIST: 'Bác sĩ',
  RECEPTIONIST: 'Lễ tân',
  ASSISTANT: 'Trợ thủ',
  PATIENT: 'Bệnh nhân',
}

export type NavItem = {
  label: string
  path: string
  icon: LucideIcon
  roles: Role[]
}

const ALL: Role[] = [ROLES.ADMIN, ROLES.DENTIST, ROLES.RECEPTIONIST, ROLES.ASSISTANT]
export const NAV_ITEMS: NavItem[] = [
  { label: 'Tổng quan', path: '/admin', icon: LayoutDashboard, roles: ALL },

  { label: 'Bệnh nhân', path: '/admin/patients', icon: Users, roles: ALL },
  { label: 'Nhân sự', path: '/admin/staff', icon: UserCog, roles: [ROLES.ADMIN] },
  { label: 'Lịch hẹn', path: '/admin/appointments', icon: CalendarDays, roles: ALL },
  { label: 'Lịch làm việc', path: '/admin/schedules', icon: CalendarClock, roles: ALL },

  { label: 'Điều trị', path: '/admin/treatments', icon: Stethoscope, roles: [ROLES.ADMIN, ROLES.DENTIST, ROLES.ASSISTANT] },
  { label: 'Hoá đơn', path: '/admin/invoices', icon: ReceiptText, roles: [ROLES.ADMIN, ROLES.RECEPTIONIST] },


  { label: 'Chấm công', path: '/admin/attendance', icon: ScanQrCode, roles: ALL },

  { label: 'Kho thuốc', path: '/admin/inventory', icon: Boxes, roles: [ROLES.ADMIN, ROLES.ASSISTANT] },
  { label: 'Danh mục thuốc', path: '/admin/medicines', icon: Pill, roles: [ROLES.ADMIN] },
  { label: 'Nhà sản xuất', path: '/admin/manufacturers', icon: Factory, roles: [ROLES.ADMIN] },

  { label: 'Dịch vụ & Bảng giá', path: '/admin/services', icon: Tag, roles: [ROLES.ADMIN] },
  { label: 'Danh mục dịch vụ', path: '/admin/service-categories', icon: FolderTree, roles: [ROLES.ADMIN] },

  { label: 'Bảng lương', path: '/admin/payrolls', icon: Wallet, roles: [ROLES.ADMIN] },
  // { label: 'Báo cáo', path: '/admin/reports', icon: BarChart3, roles: [ROLES.ADMIN] },
  { label: 'Nhật ký hệ thống', path: '/admin/audit', icon: ScrollText, roles: [ROLES.ADMIN] },
  { label: 'Cài đặt', path: '/admin/settings', icon: Settings, roles: [ROLES.ADMIN] },
]
