import { NextRequest, NextResponse } from 'next/server';
import { getPool, sql } from '@/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const classification = searchParams.get('classification');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const kpMin = searchParams.get('kpMin');
    const kpMax = searchParams.get('kpMax');
    const impact = searchParams.get('impact');
    const source = searchParams.get('source');

    const pool = await getPool();
    const req = pool.request();

    let where = 'WHERE 1=1';

    if (classification && classification !== 'all') {
      where += ' AND storm_classification = @classification';
      req.input('classification', sql.NVarChar(10), classification);
    }
    if (dateFrom) {
      where += ' AND event_start_utc >= @dateFrom';
      req.input('dateFrom', sql.DateTime2, new Date(dateFrom));
    }
    if (dateTo) {
      where += ' AND event_start_utc <= @dateTo';
      req.input('dateTo', sql.DateTime2, new Date(dateTo));
    }
    if (kpMin) {
      where += ' AND kp_index >= @kpMin';
      req.input('kpMin', sql.Decimal(3, 1), parseFloat(kpMin));
    }
    if (kpMax) {
      where += ' AND kp_index <= @kpMax';
      req.input('kpMax', sql.Decimal(3, 1), parseFloat(kpMax));
    }
    if (impact && impact !== 'all') {
      where += ' AND power_grid_impact = @impact';
      req.input('impact', sql.NVarChar(30), impact);
    }
    if (source && source !== 'all') {
      where += ' AND solar_source_type = @source';
      req.input('source', sql.NVarChar(50), source);
    }

    const [events, stats] = await Promise.all([
      req.query(`
        SELECT * FROM dbo.geomagnetic_events ${where}
        ORDER BY event_start_utc DESC
      `),
      pool.request().query(`
        SELECT
          COUNT(*) as total,
          AVG(CAST(kp_index AS FLOAT)) as avg_kp,
          MAX(kp_index) as max_kp,
          MIN(dst_index_nt) as min_dst,
          COUNT(CASE WHEN storm_classification = 'G5' THEN 1 END) as g5_count,
          COUNT(CASE WHEN storm_classification = 'G4' THEN 1 END) as g4_count,
          COUNT(CASE WHEN storm_classification = 'G3' THEN 1 END) as g3_count,
          COUNT(CASE WHEN storm_classification = 'G2' THEN 1 END) as g2_count,
          COUNT(CASE WHEN storm_classification = 'G1' THEN 1 END) as g1_count
        FROM dbo.geomagnetic_events
      `)
    ]);

    return NextResponse.json({
      events: events.recordset,
      stats: stats.recordset[0],
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
