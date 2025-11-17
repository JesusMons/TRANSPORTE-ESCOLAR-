export type RouteStatus = "ACTIVO" | "INACTIVO";


export interface RouteI {
id?: number;
name: string;
startPoint: string;
endPoint: string;
currentBusId?: number | null;
currentBus?: { id?: number | null; plate?: string | null } | null;
currentDriverId?: number | null;
currentDriver?: { id?: number | null; name?: string | null } | null;
status?: RouteStatus;
}
