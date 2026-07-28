export type ServiceItem = {
  serviceId: string
  code: string
  name: string
  description: string | null
  price: number
  duration: number
  commissionRate: number // 0..1
  isActive: boolean
  category: { serviceCategoryId: string; name: string }
}

export type ListServicesParams = {
  page?: number
  limit?: number
  categoryId?: string
  isActive?: boolean
  search?: string
}

export type ServicePayload = {
  serviceCategoryId?: string
  name?: string
  description?: string
  price?: number
  duration?: number
  commissionRate?: number
  isActive?: boolean
}
export type SvcError = { message?: string }
