export type StopStatus = 'ACTIVO' | 'INACTIVO';

export interface StopI {
  id?: number;
  name: string;
  direction: string;
  orderHint?: number | null;
  landmark?: string | null;
  status?: StopStatus;
}
