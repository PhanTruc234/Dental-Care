import { useQuery } from '@tanstack/react-query'
import { getPatient } from '../api/patient.api'
import { patientKeys } from '../api/patient.keys'

export const usePatient = (id: string) =>
  useQuery({
    queryKey: patientKeys.detail(id),
    queryFn: () => getPatient(id),
    enabled: !!id,
  })
