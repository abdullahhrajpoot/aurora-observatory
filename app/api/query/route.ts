import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/db';

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();
    if (!query) {
      return NextResponse.json({ error: 'Query is missing' }, { status: 400 });
    }
    
    const pool = await getPool();
    // Allow any kind of custom query execution
    const result = await pool.request().query(query);
    
    return NextResponse.json({
      recordset: result.recordset || [],
      rowsAffected: result.rowsAffected || [],
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error executing query' }, { status: 500 });
  }
}
