/**
 * PHCN Power Events Tracking Types
 * For tracking intermittent power supply in Nigerian hubs
 */

export interface PhcnPowerEvent {
  id: string;
  workspace_id: string | null;
  coworking_space_id: string;
  event_date: string; // DATE format YYYY-MM-DD
  event_type: 'power_on' | 'power_off';
  event_time: string; // TIME format HH:MM:SS
  recorded_at: string;
  recorded_by: string | null;
  notes: string | null;
  is_estimated: boolean;
  corrected_by: string | null;
  corrected_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PhcnPowerEventPayload {
  workspace_id?: string;
  coworking_space_id: string;
  event_date: string;
  event_type: 'power_on' | 'power_off';
  event_time: string;
  notes?: string;
  is_estimated?: boolean;
}

export interface PhcnDailySummary {
  coworking_space_id: string;
  workspace_id: string | null;
  event_date: string;
  outage_count: number;
  total_supply_hours: number;
  first_power_on: string | null;
  last_power_off: string | null;
  total_events: number;
  estimated_events_count: number;
}

export interface PowerStatus {
  isOn: boolean;
  lastEvent: PhcnPowerEvent | null;
  todaySummary: {
    outages: number;
    supplyHours: number;
    events: PhcnPowerEvent[];
  };
}
