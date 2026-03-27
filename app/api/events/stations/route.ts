import { NextResponse } from 'next/server';
import { getPool } from '@/db';

export async function GET() {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT DISTINCT observation_station
      FROM dbo.geomagnetic_events
      WHERE observation_station IS NOT NULL
      ORDER BY observation_station
    `);
    const stations = result.recordset.map((r: { observation_station: string }) => r.observation_station);
    return NextResponse.json(stations);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
