export type StopPriority = 'Normal' | 'High' | 'Critical';

export interface DemoStop {
  id: number;
  customerName: string;
  addressLine: string;
  city: string;
  state: string;
  tankLevelPercent: number;
  priority: StopPriority;
}
