import { NextRequest, NextResponse } from 'next/server';
import { getPool, sql } from '@/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query('SELECT * FROM dbo.geomagnetic_events WHERE event_id = @id');

    if (result.recordset.length === 0)
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });

    return NextResponse.json(result.recordset[0]);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const pool = await getPool();
    const req = pool.request();

    req.input('id', sql.Int, parseInt(id));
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
      UPDATE dbo.geomagnetic_events SET
        event_name = @event_name,
        kp_index = @kp_index,
        dst_index_nt = @dst_index_nt,
        solar_wind_speed_kmps = @solar_wind_speed_kmps,
        bz_component_nt = @bz_component_nt,
        event_start_utc = @event_start_utc,
        event_peak_utc = @event_peak_utc,
        duration_hours = @duration_hours,
        aurora_latitude_deg = @aurora_latitude_deg,
        storm_classification = @storm_classification,
        power_grid_impact = @power_grid_impact,
        satellite_anomalies = @satellite_anomalies,
        solar_source_type = @solar_source_type,
        observation_station = @observation_station,
        observer_notes = @observer_notes,
        updated_at = GETUTCDATE()
      OUTPUT INSERTED.*
      WHERE event_id = @id
    `);

    if (result.recordset.length === 0)
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });

    return NextResponse.json(result.recordset[0]);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query('DELETE FROM dbo.geomagnetic_events WHERE event_id = @id');

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
