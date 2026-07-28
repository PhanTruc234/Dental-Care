import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listPatients } from '../api/patient.api'
import { patientKeys } from '../api/patient.keys'
import type { ListPatientsParams } from '../types'

export const usePatients = (params: ListPatientsParams) =>
  useQuery({
    queryKey: patientKeys.list(params),
    queryFn: () => listPatients(params),
    placeholderData: keepPreviousData,
  })
