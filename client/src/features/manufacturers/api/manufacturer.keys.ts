import type { ListManufacturersParams } from '../types'

export const manufacturerKeys = {
  all: ['manufacturers'] as const,
  list: (params?: ListManufacturersParams) =>
    [...manufacturerKeys.all, 'list', params ?? {}] as const,
}
