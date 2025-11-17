export type IncidenceSeverity = "BAJA" | "MEDIA" | "ALTA" | "CRITICA";
export type IncidenceStatus = "ACTIVO" | "INACTIVO";

export interface IncidenceI {
  id?: number;
  busId: number;
  routeId: number;
  description: string;
  severity: IncidenceSeverity;
  status?: IncidenceStatus;
  reportedAt: Date;
  resolvedAt?: Date | null;
  reportedBy: string;
  actionsTaken?: string | null;
}
