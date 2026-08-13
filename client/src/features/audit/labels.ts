import type { LucideIcon } from 'lucide-react'
import {
  Activity, Boxes, CalendarCheck, CalendarClock, CalendarDays, CalendarX,
  KeyRound, LogIn, LogOut, PackageMinus, PackagePlus, Paperclip, Pill,
  ReceiptText, RotateCcw, ShieldAlert, ShieldX, Stethoscope, Tag, Trash2,
  UserCheck, UserCog, UserPlus, UserX, Wallet,
} from 'lucide-react'

/** Sắc thái để tô màu huy hiệu/biểu tượng theo ý nghĩa hành động. */
export type Tone = 'success' | 'info' | 'warning' | 'danger' | 'auth' | 'neutral'

export const TONE_STYLES: Record<Tone, { badge: string; icon: string }> = {
  success: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  },
  info: {
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
    icon: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  },
  warning: {
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    icon: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  },
  danger: {
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
    icon: 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  },
  auth: {
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
    icon: 'bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300',
  },
  neutral: {
    badge: 'bg-muted text-muted-foreground',
    icon: 'bg-muted text-muted-foreground',
  },
}

type ActionMeta = { label: string; icon: LucideIcon; tone: Tone }

/** Chuyển mã hành động kỹ thuật thành mô tả tiếng Việt dễ hiểu. */
export const ACTION_META: Record<string, ActionMeta> = {
  // Tài khoản & bảo mật
  REGISTER: { label: 'Đăng ký tài khoản', icon: UserPlus, tone: 'auth' },
  LOGIN: { label: 'Đăng nhập hệ thống', icon: LogIn, tone: 'auth' },
  LOGIN_FAILED: { label: 'Đăng nhập thất bại', icon: ShieldAlert, tone: 'danger' },
  LOGOUT: { label: 'Đăng xuất', icon: LogOut, tone: 'auth' },
  LOGOUT_ALL: { label: 'Đăng xuất khỏi mọi thiết bị', icon: LogOut, tone: 'warning' },
  SESSION_REVOKED: { label: 'Thu hồi phiên đăng nhập', icon: ShieldX, tone: 'warning' },
  PASSWORD_CHANGED: { label: 'Đổi mật khẩu', icon: KeyRound, tone: 'auth' },
  PASSWORD_RESET: { label: 'Đặt lại mật khẩu', icon: KeyRound, tone: 'auth' },
  TOKEN_REUSE_DETECTED: { label: 'Phát hiện đăng nhập bất thường', icon: ShieldAlert, tone: 'danger' },
  USER_ACTIVATED: { label: 'Kích hoạt tài khoản', icon: UserCheck, tone: 'success' },
  USER_DEACTIVATED: { label: 'Khoá tài khoản', icon: UserX, tone: 'warning' },
  USER_ROLE_CHANGED: { label: 'Thay đổi vai trò tài khoản', icon: UserCog, tone: 'info' },

  // Nhân sự
  STAFF_CREATED: { label: 'Thêm nhân viên', icon: UserPlus, tone: 'success' },
  STAFF_UPDATED: { label: 'Cập nhật thông tin nhân viên', icon: UserCog, tone: 'info' },

  // Dịch vụ
  SERVICE_CREATED: { label: 'Thêm dịch vụ', icon: Tag, tone: 'success' },
  SERVICE_UPDATED: { label: 'Cập nhật dịch vụ', icon: Tag, tone: 'info' },

  // Thuốc
  MEDICINE_CREATED: { label: 'Thêm thuốc', icon: Pill, tone: 'success' },
  MEDICINE_UPDATED: { label: 'Cập nhật thuốc', icon: Pill, tone: 'info' },

  // Bệnh nhân
  PATIENT_CREATED: { label: 'Thêm bệnh nhân', icon: UserPlus, tone: 'success' },
  PATIENT_UPDATED: { label: 'Cập nhật hồ sơ bệnh nhân', icon: UserCog, tone: 'info' },
  PATIENT_DELETED: { label: 'Xoá bệnh nhân', icon: Trash2, tone: 'danger' },
  PATIENT_RESTORED: { label: 'Khôi phục bệnh nhân', icon: RotateCcw, tone: 'success' },

  // Lịch làm việc
  SCHEDULE_CREATED: { label: 'Tạo lịch làm việc', icon: CalendarClock, tone: 'success' },
  SCHEDULE_UPDATED: { label: 'Cập nhật lịch làm việc', icon: CalendarClock, tone: 'info' },
  SCHEDULE_DELETED: { label: 'Xoá lịch làm việc', icon: CalendarX, tone: 'danger' },
  SCHEDULE_BULK_CREATED: { label: 'Tạo nhiều lịch làm việc', icon: CalendarClock, tone: 'success' },
  SCHEDULE_COPIED: { label: 'Sao chép lịch làm việc', icon: CalendarClock, tone: 'info' },

  // Lịch hẹn
  APPOINTMENT_CREATED: { label: 'Đặt lịch hẹn', icon: CalendarDays, tone: 'success' },
  APPOINTMENT_CONFIRMED: { label: 'Xác nhận lịch hẹn', icon: CalendarCheck, tone: 'success' },
  APPOINTMENT_CHECKED_IN: { label: 'Bệnh nhân đã đến khám', icon: CalendarCheck, tone: 'info' },
  APPOINTMENT_COMPLETED: { label: 'Hoàn thành lịch hẹn', icon: CalendarCheck, tone: 'success' },
  APPOINTMENT_CANCELLED: { label: 'Huỷ lịch hẹn', icon: CalendarX, tone: 'warning' },
  APPOINTMENT_NO_SHOW: { label: 'Bệnh nhân không đến', icon: CalendarX, tone: 'warning' },
  APPOINTMENT_RESCHEDULED: { label: 'Dời lịch hẹn', icon: CalendarClock, tone: 'info' },

  // Kho
  STOCK_IMPORTED: { label: 'Nhập kho', icon: PackagePlus, tone: 'success' },
  STOCK_EXPORTED: { label: 'Xuất kho', icon: PackageMinus, tone: 'info' },
  STOCK_ADJUSTED: { label: 'Điều chỉnh tồn kho', icon: Boxes, tone: 'info' },

  // Điều trị
  TREATMENT_CREATED: { label: 'Tạo hồ sơ điều trị', icon: Stethoscope, tone: 'success' },
  TREATMENT_FINALIZED: { label: 'Hoàn tất điều trị', icon: Stethoscope, tone: 'success' },
  TREATMENT_VOIDED: { label: 'Huỷ hồ sơ điều trị', icon: Stethoscope, tone: 'warning' },
  ALLERGY_OVERRIDDEN: { label: 'Bỏ qua cảnh báo dị ứng', icon: ShieldAlert, tone: 'danger' },
  ATTACHMENT_UPLOADED: { label: 'Tải lên tệp hồ sơ', icon: Paperclip, tone: 'info' },

  // Hoá đơn & thanh toán
  INVOICE_CREATED: { label: 'Lập hoá đơn', icon: ReceiptText, tone: 'success' },
  INVOICE_CANCELLED: { label: 'Huỷ hoá đơn', icon: ReceiptText, tone: 'warning' },
  PAYMENT_RECORDED: { label: 'Ghi nhận thanh toán', icon: Wallet, tone: 'success' },
  PAYMENT_LINK_CREATED: { label: 'Tạo liên kết thanh toán', icon: Wallet, tone: 'info' },
  INVOICE_PAID: { label: 'Hoá đơn đã thanh toán', icon: Wallet, tone: 'success' },

  // Chấm công
  ATTENDANCE_CHECKED_IN: { label: 'Chấm công vào ca', icon: LogIn, tone: 'info' },
  ATTENDANCE_CHECKED_OUT: { label: 'Chấm công tan ca', icon: LogOut, tone: 'info' },

  // Lương
  SALARY_SET: { label: 'Thiết lập mức lương', icon: Wallet, tone: 'info' },
  PAYROLL_GENERATED: { label: 'Tạo bảng lương', icon: Wallet, tone: 'success' },
  PAYROLL_UPDATED: { label: 'Cập nhật bảng lương', icon: Wallet, tone: 'info' },
  PAYROLL_CONFIRMED: { label: 'Duyệt bảng lương', icon: Wallet, tone: 'success' },
  PAYROLL_PAID: { label: 'Chi trả lương', icon: Wallet, tone: 'success' },
  PAYROLL_CANCELLED: { label: 'Huỷ bảng lương', icon: Wallet, tone: 'warning' },
}

/** Hành động chưa được ánh xạ vẫn hiển thị gọn gàng thay vì mã thô. */
export const fallbackActionMeta = (action: string): ActionMeta => ({
  label: action
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase()),
  icon: Activity,
  tone: 'neutral',
})

export const getActionMeta = (action: string): ActionMeta =>
  ACTION_META[action] ?? fallbackActionMeta(action)

/** Tên bảng dữ liệu → danh từ tiếng Việt thân thiện. */
export const ENTITY_LABELS: Record<string, string> = {
  User: 'tài khoản',
  RefreshToken: 'phiên đăng nhập',
  Staff: 'nhân viên',
  Patient: 'bệnh nhân',
  Appointment: 'lịch hẹn',
  StaffSchedule: 'lịch làm việc',
  Service: 'dịch vụ',
  Medicine: 'thuốc',
  MedicineBatch: 'lô thuốc',
  TreatmentRecord: 'hồ sơ điều trị',
  MedicalAttachment: 'tệp hồ sơ',
  Invoice: 'hoá đơn',
  Attendance: 'chấm công',
  Salary: 'lương',
  Payroll: 'bảng lương',
}

export const getEntityLabel = (entity: string): string => ENTITY_LABELS[entity] ?? entity

/** Nhóm hành động cho bộ lọc dạng danh sách thả xuống (dùng optgroup). */
export const ACTION_GROUPS: { label: string; actions: string[] }[] = [
  { label: 'Tài khoản & bảo mật', actions: ['LOGIN', 'LOGIN_FAILED', 'LOGOUT', 'LOGOUT_ALL', 'REGISTER', 'PASSWORD_CHANGED', 'PASSWORD_RESET', 'SESSION_REVOKED', 'TOKEN_REUSE_DETECTED', 'USER_ACTIVATED', 'USER_DEACTIVATED', 'USER_ROLE_CHANGED'] },
  { label: 'Bệnh nhân', actions: ['PATIENT_CREATED', 'PATIENT_UPDATED', 'PATIENT_DELETED', 'PATIENT_RESTORED'] },
  { label: 'Lịch hẹn', actions: ['APPOINTMENT_CREATED', 'APPOINTMENT_CONFIRMED', 'APPOINTMENT_CHECKED_IN', 'APPOINTMENT_COMPLETED', 'APPOINTMENT_CANCELLED', 'APPOINTMENT_NO_SHOW', 'APPOINTMENT_RESCHEDULED'] },
  { label: 'Điều trị', actions: ['TREATMENT_CREATED', 'TREATMENT_FINALIZED', 'TREATMENT_VOIDED', 'ALLERGY_OVERRIDDEN', 'ATTACHMENT_UPLOADED'] },
  { label: 'Hoá đơn & thanh toán', actions: ['INVOICE_CREATED', 'INVOICE_PAID', 'INVOICE_CANCELLED', 'PAYMENT_RECORDED', 'PAYMENT_LINK_CREATED'] },
  { label: 'Kho & thuốc', actions: ['STOCK_IMPORTED', 'STOCK_EXPORTED', 'STOCK_ADJUSTED', 'MEDICINE_CREATED', 'MEDICINE_UPDATED'] },
  { label: 'Dịch vụ', actions: ['SERVICE_CREATED', 'SERVICE_UPDATED'] },
  { label: 'Nhân sự & lịch làm việc', actions: ['STAFF_CREATED', 'STAFF_UPDATED', 'SCHEDULE_CREATED', 'SCHEDULE_UPDATED', 'SCHEDULE_DELETED', 'SCHEDULE_BULK_CREATED', 'SCHEDULE_COPIED'] },
  { label: 'Chấm công & lương', actions: ['ATTENDANCE_CHECKED_IN', 'ATTENDANCE_CHECKED_OUT', 'SALARY_SET', 'PAYROLL_GENERATED', 'PAYROLL_UPDATED', 'PAYROLL_CONFIRMED', 'PAYROLL_PAID', 'PAYROLL_CANCELLED'] },
]

/** Danh sách đối tượng cho bộ lọc, đã gộp trùng (Medicine/MedicineBatch…). */
export const ENTITY_FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: 'Patient', label: 'Bệnh nhân' },
  { value: 'Appointment', label: 'Lịch hẹn' },
  { value: 'TreatmentRecord', label: 'Hồ sơ điều trị' },
  { value: 'Invoice', label: 'Hoá đơn' },
  { value: 'Service', label: 'Dịch vụ' },
  { value: 'Medicine', label: 'Thuốc' },
  { value: 'Staff', label: 'Nhân viên' },
  { value: 'StaffSchedule', label: 'Lịch làm việc' },
  { value: 'Attendance', label: 'Chấm công' },
  { value: 'Payroll', label: 'Bảng lương' },
  { value: 'User', label: 'Tài khoản' },
]

/** Nhãn tiếng Việt cho vài trường dữ liệu hay gặp trong phần chi tiết kỹ thuật. */
export const FIELD_LABELS: Record<string, string> = {
  provider: 'Phương thức',
  status: 'Trạng thái',
  role: 'Vai trò',
  isActive: 'Đang hoạt động',
  name: 'Tên',
  fullName: 'Họ tên',
  email: 'Email',
  phone: 'Số điện thoại',
  price: 'Giá',
  amount: 'Số tiền',
  note: 'Ghi chú',
  reason: 'Lý do',
  startTime: 'Bắt đầu',
  endTime: 'Kết thúc',
}

export const getFieldLabel = (key: string): string =>
  FIELD_LABELS[key] ??
  key.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ').replace(/^\w/, (c) => c.toUpperCase()).trim()

/** Thời gian tương đối, tiếng Việt: "5 phút trước", "Hôm qua", … */
export const formatRelativeVi = (input: string | Date): string => {
  const then = new Date(input).getTime()
  const diff = Date.now() - then
  if (Number.isNaN(then)) return ''
  if (diff < 0) return 'Vừa xong'
  const sec = Math.floor(diff / 1000)
  if (sec < 60) return 'Vừa xong'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min} phút trước`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} giờ trước`
  const day = Math.floor(hour / 24)
  if (day === 1) return 'Hôm qua'
  if (day < 7) return `${day} ngày trước`
  const week = Math.floor(day / 7)
  if (week < 5) return `${week} tuần trước`
  const month = Math.floor(day / 30)
  if (month < 12) return `${month} tháng trước`
  return `${Math.floor(day / 365)} năm trước`
}
