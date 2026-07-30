import { useQuery } from '@tanstack/react-query'
import { getDentists } from '../api/booking.api'
import { bookingKeys } from '../api/booking.keys'

export const useDentists = () =>
  useQuery({
    queryKey: bookingKeys.dentists(),
    queryFn: getDentists,
    staleTime: 5 * 60_000,
  })
