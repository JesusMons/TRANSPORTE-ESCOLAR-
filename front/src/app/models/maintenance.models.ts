export type MaintenanceType = "PREVENTIVO" | "CORRECTIVO" | "INSPECCION";
export type MaintenanceStatus = "ACTIVO" | "INACTIVO";

export interface MaintenanceI {
  id?: number;
  busId: number;
  type: MaintenanceType;
  description: string;
  cost?: number | null;
  performedAt: Date;
  nextDueDate?: Date | null;
  status?: MaintenanceStatus;
  mechanic?: string | null;
  odometer?: number | null;
}
