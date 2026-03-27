'use client';
import { useEffect, useState, useCallback } from 'react';
import { GeomagneticEvent, StormClass, STORM_CLASS_COLORS, GRID_IMPACTS, SOLAR_SOURCES } from '@/db/schema';

interface Stats { total: number; avg_kp: number; max_kp: number; min_dst: number; g1_count: number; g2_count: number; g3_count: number; g4_count: number; g5_count: number; }

export default function ReportsPage() {
  const [tab, setTab] = useState<'visual' | 'sql'>('visual');
  const [events, setEvents] = useState<GeomagneticEvent[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [classification, setClassification] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [kpMin, setKpMin] = useState('0');
  const [kpMax, setKpMax] = useState('9');
  const [impact, setImpact] = useState('all');
  const [source, setSource] = useState('all');

  // SQL Editor
  const [sqlQuery, setSqlQuery] = useState(`SELECT TOP 10 \n  event_name, kp_index, dst_index_nt, storm_classification \nFROM \n  dbo.geomagnetic_events \nORDER BY \n  kp_index DESC;`);
  const [sqlResults, setSqlResults] = useState<any[]>([]);
  const [sqlError, setSqlError] = useState('');
  const [sqlLoading, setSqlLoading] = useState(false);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (classification !== 'all') params.set('classification', classification);
    if (dateFrom) params.set('dateFrom', dateFrom);
    if (dateTo) params.set('dateTo', dateTo);
    if (kpMin !== '0') params.set('kpMin', kpMin);
    if (kpMax !== '9') params.set('kpMax', kpMax);
    if (impact !== 'all') params.set('impact', impact);
    if (source !== 'all') params.set('source', source);
    const res = await fetch(`/api/reports?${params}`);
    const data = await res.json();
    setEvents(data.events);
    setStats(data.stats);
    setLoading(false);
  }, [classification, dateFrom, dateTo, kpMin, kpMax, impact, source]);

  useEffect(() => { if (tab === 'visual') fetchReport(); }, [tab, fetchReport]);

  const runRawQuery = async () => {
    setSqlLoading(true);
    setSqlError('');
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlQuery })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Syntax error');
      setSqlResults(data.recordset || []);
    } catch (err: any) {
      setSqlError(err.message);
      setSqlResults([]);
    } finally {
      setSqlLoading(false);
    }
  };

  const inputStyle = { background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontFamily: 'var(--sans)', fontSize: 13, padding: '8px 12px', width: '100%', outline: 'none' };
  const labelStyle = { display: 'block', fontFamily: 'var(--sans)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' as const, color: 'var(--text-muted)', marginBottom: 6 };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--primary)', fontWeight: 600, letterSpacing: '0.1em', marginBottom: 8 }}>◧ ANALYTICAL REPORTS</p>
          <h1 style={{ fontWeight: 800, fontSize: 36, letterSpacing: '-0.02em' }}>Advanced Data Queries</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, background: 'var(--bg-input)', padding: 6, borderRadius: 12 }}>
          <button onClick={() => setTab('visual')} className={tab === 'visual' ? 'btn-primary' : 'btn-ghost'} style={{ padding: '8px 24px', border: 'none', background: tab === 'visual' ? 'var(--bg-card)' : 'transparent', color: tab === 'visual' ? 'var(--primary)' : 'var(--text-muted)', boxShadow: tab === 'visual' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}>Visual Builder</button>
          <button onClick={() => setTab('sql')} className={tab === 'sql' ? 'btn-primary' : 'btn-ghost'} style={{ padding: '8px 24px', border: 'none', background: tab === 'sql' ? 'var(--bg-card)' : 'transparent', color: tab === 'sql' ? 'var(--primary)' : 'var(--text-muted)', boxShadow: tab === 'sql' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}>Raw SQL Editor</button>
        </div>
      </div>

      {tab === 'visual' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20 }}>
          {/* Filter panel */}
          <div>
            <div className="glass" style={{ padding: 24, position: 'sticky', top: 80 }}>
              <p style={{ fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>Filter Controls</p>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Storm Classification</label>
                <select value={classification} onChange={e => setClassification(e.target.value)} style={inputStyle}>
                  <option value="all">All Classes</option>
                  {['G1','G2','G3','G4','G5'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Date From</label>
                <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={inputStyle} />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Date To</label>
                <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={inputStyle} />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>KP Min: <span style={{ color: 'var(--primary)' }}>{kpMin}</span></label>
                <input type="range" min="0" max="9" step="0.5" value={kpMin} onChange={e => setKpMin(e.target.value)} />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>KP Max: <span style={{ color: 'var(--primary)' }}>{kpMax}</span></label>
                <input type="range" min="0" max="9" step="0.5" value={kpMax} onChange={e => setKpMax(e.target.value)} />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Grid Impact</label>
                <select value={impact} onChange={e => setImpact(e.target.value)} style={inputStyle}>
                  <option value="all">All</option>
                  {GRID_IMPACTS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Solar Source</label>
                <select value={source} onChange={e => setSource(e.target.value)} style={inputStyle}>
                  <option value="all">All</option>
                  {SOLAR_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <button onClick={() => { setClassification('all'); setDateFrom(''); setDateTo(''); setKpMin('0'); setKpMax('9'); setImpact('all'); setSource('all'); }} className="btn-ghost" style={{ width: '100%', textAlign: 'center' }}>
                Reset Filters
              </button>
            </div>
          </div>

          {/* Results */}
          <div>
            {stats && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'Filtered Events', value: events.length },
                  { label: 'Avg KP (All)', value: Number(stats.avg_kp).toFixed(2) },
                  { label: 'Peak KP (All)', value: Number(stats.max_kp).toFixed(1) },
                  { label: 'Min Dst (All)', value: stats.min_dst ? `${stats.min_dst} nT` : '—' },
                ].map(s => (
                  <div key={s.label} className="glass" style={{ padding: 16, textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--sans)', fontSize: 24, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>{s.value}</div>
                    <div style={{ fontFamily: 'var(--sans)', fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            {stats && (
              <div className="glass" style={{ padding: 20, marginBottom: 20 }}>
                <p style={{ fontFamily: 'var(--sans)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 16 }}>Classification Breakdown (All Records)</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['G5','G4','G3','G2','G1'] as StormClass[]).map(g => {
                    const count = stats[`${g.toLowerCase()}_count` as keyof Stats] as number;
                    return (
                      <div key={g} style={{ flex: 1, textAlign: 'center', padding: '12px 8px', borderRadius: 10, background: 'var(--bg-card)', border: `1px solid var(--border)` }}>
                        <div style={{ fontFamily: 'var(--sans)', fontSize: 26, fontWeight: 700, color: STORM_CLASS_COLORS[g] }}>{count}</div>
                        <span className={`badge badge-${g}`} style={{ marginTop: 6, display: 'inline-block' }}>{g}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="glass">
              {loading ? (
                <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--sans)', color: 'var(--text-muted)' }}>Running query…</div>
              ) : events.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--sans)', color: 'var(--text-muted)' }}>No events match the selected filters.</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Event Name</th><th>Date</th><th>KP</th><th>Dst (nT)</th>
                        <th>Class</th><th>Grid Impact</th><th>Source</th><th>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {events.map(e => (
                        <tr key={e.event_id}>
                          <td style={{ fontWeight: 600 }}>{e.event_name}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>{new Date(e.event_start_utc).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                          <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{Number(e.kp_index).toFixed(1)}</td>
                          <td>{e.dst_index_nt ?? '—'}</td>
                          <td>{e.storm_classification ? <span className={`badge badge-${e.storm_classification}`}>{e.storm_classification}</span> : '—'}</td>
                          <td>{e.power_grid_impact ?? '—'}</td>
                          <td>{e.solar_source_type ?? '—'}</td>
                          <td>{e.duration_hours ? `${e.duration_hours}h` : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* SQL EDITOR TAB */
        <div style={{ display: 'grid', gap: 24 }}>
          <div className="glass" style={{ padding: 24 }}>
            <p style={{ fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>Execute Raw T-SQL</p>
            <p style={{ fontFamily: 'var(--sans)', fontSize: 14, color: 'var(--text-muted)', marginBottom: 20 }}>
              Query the <code>dbo.geomagnetic_events</code> table natively.
            </p>
            <div style={{ background: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 16 }}>
              <textarea 
                value={sqlQuery}
                onChange={e => setSqlQuery(e.target.value)}
                style={{ width: '100%', height: 200, background: 'transparent', color: '#e2e8f0', border: 'none', outline: 'none', fontFamily: 'var(--mono)', fontSize: 14, resize: 'vertical' }}
                spellCheck={false}
              />
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button onClick={runRawQuery} className="btn-primary" disabled={sqlLoading}>
                {sqlLoading ? 'Running...' : '▶ Execute Query'}
              </button>
              {sqlError && <p style={{ color: 'var(--danger)', fontSize: 14, fontFamily: 'var(--sans)' }}>{sqlError}</p>}
            </div>
          </div>

          {sqlResults && sqlResults.length > 0 && (
            <div className="glass" style={{ padding: 20, overflowX: 'auto' }}>
              <p style={{ fontFamily: 'var(--sans)', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 16 }}>
                Results Panel ({sqlResults.length} records)
              </p>
              <table className="data-table">
                <thead>
                  <tr>
                    {Object.keys(sqlResults[0]).map(k => (
                      <th key={k} style={{ fontFamily: 'var(--mono)', textTransform: 'none', fontSize: 12 }}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sqlResults.map((r, i) => (
                    <tr key={i}>
                      {Object.values(r).map((val: any, j) => (
                        <td key={j} style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text)' }}>
                          {val === null ? <span style={{ color: '#cbd5e1' }}>NULL</span> : String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {sqlResults && sqlResults.length === 0 && !sqlError && !sqlLoading && (
            <div className="glass" style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--sans)', color: 'var(--text-muted)' }}>
              No rows returned.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
