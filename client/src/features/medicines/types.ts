export const MEDICINE_UNITS = {
  TABLET: 'TABLET',
  CAPSULE: 'CAPSULE',
  BOTTLE: 'BOTTLE',
  TUBE: 'TUBE',
  BOX: 'BOX',
  PACK: 'PACK',
} as const
export type MedicineUnit = (typeof MEDICINE_UNITS)[keyof typeof MEDICINE_UNITS]
export const UNIT_LABELS: Record<MedicineUnit, string> = {
  TABLET: 'Viên',
  CAPSULE: 'Viên nang',
  BOTTLE: 'Chai',
  TUBE: 'Tuýp',
  BOX: 'Hộp',
  PACK: 'Gói',
}


export type MedicineItem = {
  medicineId: string
  code: string
  name: string
  unit: MedicineUnit
  sellingPrice: number
  minStock: number
  isActive: boolean
  manufacturer: { manufacturerId: string; name: string } | null
}

export type ListMedicinesParams = {
  page?: number
  limit?: number
  unit?: MedicineUnit
  isActive?: boolean
  search?: string
}

export type MedicinePayload = {
  name?: string
  unit?: MedicineUnit
  manufacturerId?: string
  sellingPrice?: number
  minStock?: number
  isActive?: boolean
}
export type MedError = { message?: string }
