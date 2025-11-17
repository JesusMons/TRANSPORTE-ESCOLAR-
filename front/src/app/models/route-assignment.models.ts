export type AssignmentStatus = "ACTIVO" | "INACTIVO";

export interface RouteAssignmentI {
  id?: number;
  routeId: number;
  busId: number;
  driverId?: number | null;
  startDate: Date;
  endDate?: Date | null;
  status?: AssignmentStatus;
}
