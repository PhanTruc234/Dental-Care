import { useQuery } from "@tanstack/react-query";
import { appointmentKeys } from "../api/appointment.keys";
import { getAppointment } from "../api/appointment.api";

export const useAppointment = (id: string) =>
    useQuery({
        queryKey: appointmentKeys.detail(id),
        queryFn: () => getAppointment(id),
    })