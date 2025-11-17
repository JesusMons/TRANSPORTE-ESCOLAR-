export type RouteStopStatus = "ACTIVO" | "INACTIVO";

export interface RouteStopI {
  routeId: number;
  stopId: number;
  position: number;
  scheduledTimeHint?: string | null;
  status?: RouteStopStatus;
}
