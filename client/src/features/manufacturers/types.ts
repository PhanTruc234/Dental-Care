export type Manufacturer = {
  manufacturerId: string
  name: string
  country: string | null
  isActive: boolean
  medicineCount: number
}

export type ListManufacturersParams = {
  search?: string
  isActive?: boolean
}

export type ManufacturerPayload = {
  name?: string
  country?: string | null
  isActive?: boolean
}

export type ManufacturerError = { message?: string }
