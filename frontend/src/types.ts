export interface Employee {
  id: string;
  name: string;
  role: string;
  isDefault: boolean;
  createdAt: string;
}

export interface TimelineEntry {
  weekId: string;
  startDate: string;
  endDate: string;
  allocatedEmployees: string[];
  isManualOverride: boolean;
}

export interface TimelineResponse {
  weeks: TimelineEntry[];
  currentWeek: string;
}

export interface Config {
  totalSeats: number;
}

export interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
}
