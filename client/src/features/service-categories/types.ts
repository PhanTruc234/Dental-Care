export type ServiceCategory = {
  serviceCategoryId: string
  name: string
  description: string | null
  serviceCount: number
}

export type CategoryPayload = { name: string; description?: string | null }
export type CatError = { message?: string }
