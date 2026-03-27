/**
 * AURORA OBSERVATORY — Database Schema Definitions
 *
 * Table: geomagnetic_events
 * SQL Server | AuroraObservatory database
 *
 * Designed to support future tables:
 *   - observation_stations (FK: observation_station)
 *   - solar_flare_events   (FK: solar_source_type / CME parent)
 *   - satellite_anomaly_reports (FK: event_id)
 *   - aurora_sighting_reports   (FK: event_id)
 */

export interface GeomagneticEvent {
  event_id: number;
  event_name: string;
  kp_index: number;                     // 0.0 – 9.0, planetary K-index
  dst_index_nt: number | null;          // Disturbance Storm Time (nT), negative = stronger
  solar_wind_speed_kmps: number | null; // Solar wind speed in km/s
  bz_component_nt: number | null;       // IMF Bz southward component (nT), negative = geoeffective
  event_start_utc: string;              // ISO datetime string from DB
  event_peak_utc: string | null;
  duration_hours: number | null;
  aurora_latitude_deg: number | null;   // Equatorward boundary of aurora (degrees)
  storm_classification: StormClass | null;
  power_grid_impact: GridImpact | null;
  satellite_anomalies: string | null;
  solar_source_type: SolarSource | null;
  observation_station: string | null;
  observer_notes: string | null;
  created_at: string;
  updated_at: string;
}

export type StormClass = 'G1' | 'G2' | 'G3' | 'G4' | 'G5';
export type GridImpact = 'None' | 'Minor' | 'Moderate' | 'Severe' | 'Catastrophic';
export type SolarSource = 'CME' | 'Solar Flare' | 'CIR' | 'HSS' | 'Combined';

export type CreateEventInput = Omit<GeomagneticEvent, 'event_id' | 'created_at' | 'updated_at'>;
export type UpdateEventInput = Partial<CreateEventInput>;

export const STORM_CLASSES: StormClass[] = ['G1', 'G2', 'G3', 'G4', 'G5'];
export const GRID_IMPACTS: GridImpact[] = ['None', 'Minor', 'Moderate', 'Severe', 'Catastrophic'];
export const SOLAR_SOURCES: SolarSource[] = ['CME', 'Solar Flare', 'CIR', 'HSS', 'Combined'];

export const STORM_CLASS_COLORS: Record<StormClass, string> = {
  G1: '#00b4d8',
  G2: '#4cc9f0',
  G3: '#f4a261',
  G4: '#e76f51',
  G5: '#d62828',
};

export const STORM_CLASS_LABELS: Record<StormClass, string> = {
  G1: 'Minor',
  G2: 'Moderate',
  G3: 'Strong',
  G4: 'Severe',
  G5: 'Extreme',
};
