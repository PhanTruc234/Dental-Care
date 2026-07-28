import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createManufacturer, deleteManufacturer, listManufacturers, updateManufacturer } from '../api/manufacturer.api'
import type { ListManufacturersParams, Manufacturer, ManufacturerError, ManufacturerPayload } from '../types'

export const useManufacturers = (params?: ListManufacturersParams) =>
  useQuery({
    queryKey: ['manufacturers', params ?? {}],
    queryFn: () => listManufacturers(params),
    staleTime: 60_000,
  })

const useInvalidate = () => {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['manufacturers'] })
    qc.invalidateQueries({ queryKey: ['medicines'] })
  }
}

export const useCreateManufacturer = () => {
  const invalidate = useInvalidate()
  return useMutation<Manufacturer, ManufacturerError, ManufacturerPayload>({
    mutationFn: createManufacturer,
    onSuccess: invalidate,
  })
}

export const useUpdateManufacturer = (id: string) => {
  const invalidate = useInvalidate()
  return useMutation<Manufacturer, ManufacturerError, ManufacturerPayload>({
    mutationFn: (body) => updateManufacturer(id, body),
    onSuccess: invalidate,
  })
}

export const useToggleManufacturer = () => {
  const invalidate = useInvalidate()
  return useMutation<Manufacturer, ManufacturerError, { id: string; isActive: boolean }>({
    mutationFn: ({ id, isActive }) => updateManufacturer(id, { isActive }),
    onSuccess: invalidate,
  })
}

export const useDeleteManufacturer = () => {
  const invalidate = useInvalidate()
  return useMutation<null, ManufacturerError, string>({
    mutationFn: deleteManufacturer,
    onSuccess: invalidate,
  })
}