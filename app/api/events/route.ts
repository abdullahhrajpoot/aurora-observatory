import { NextRequest, NextResponse } from 'next/server';
import { getPool, sql } from '@/db';

export async function GET() {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT * FROM dbo.geomagnetic_events
      ORDER BY event_start_utc DESC
    `);
    return NextResponse.json(result.recordset);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const pool = await getPool();
    const req = pool.request();

    req.input('event_name', sql.NVarChar(200), body.event_name);
    req.input('kp_index', sql.Decimal(3, 1), body.kp_index);
    req.input('dst_index_nt', sql.Int, body.dst_index_nt ?? null);
    req.input('solar_wind_speed_kmps', sql.Decimal(7, 2), body.solar_wind_speed_kmps ?? null);
    req.input('bz_component_nt', sql.Decimal(7, 2), body.bz_component_nt ?? null);
    req.input('event_start_utc', sql.DateTime2, body.event_start_utc);
    req.input('event_peak_utc', sql.DateTime2, body.event_peak_utc ?? null);
    req.input('duration_hours', sql.Decimal(5, 2), body.duration_hours ?? null);
    req.input('aurora_latitude_deg', sql.Decimal(5, 2), body.aurora_latitude_deg ?? null);
    req.input('storm_classification', sql.NVarChar(10), body.storm_classification ?? null);
    req.input('power_grid_impact', sql.NVarChar(30), body.power_grid_impact ?? null);
    req.input('satellite_anomalies', sql.NVarChar(500), body.satellite_anomalies ?? null);
    req.input('solar_source_type', sql.NVarChar(50), body.solar_source_type ?? null);
    req.input('observation_station', sql.NVarChar(100), body.observation_station ?? null);
    req.input('observer_notes', sql.NVarChar(sql.MAX), body.observer_notes ?? null);

    const result = await req.query(`
      INSERT INTO dbo.geomagnetic_events
        (event_name, kp_index, dst_index_nt, solar_wind_speed_kmps, bz_component_nt,
         event_start_utc, event_peak_utc, duration_hours, aurora_latitude_deg,
         storm_classification, power_grid_impact, satellite_anomalies,
         solar_source_type, observation_station, observer_notes)
      OUTPUT INSERTED.*
      VALUES
        (@event_name, @kp_index, @dst_index_nt, @solar_wind_speed_kmps, @bz_component_nt,
         @event_start_utc, @event_peak_utc, @duration_hours, @aurora_latitude_deg,
         @storm_classification, @power_grid_impact, @satellite_anomalies,
         @solar_source_type, @observation_station, @observer_notes)
    `);

    return NextResponse.json(result.recordset[0], { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
