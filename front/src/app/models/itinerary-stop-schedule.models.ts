export type ItineraryStopScheduleStatus = "ACTIVO" | "INACTIVO";

export interface ItineraryStopScheduleI {
  itineraryId: number;
  stopId: number;
  scheduledTime: string;
  status?: ItineraryStopScheduleStatus;
}
