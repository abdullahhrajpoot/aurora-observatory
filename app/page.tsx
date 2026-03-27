'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GeomagneticEvent, STORM_CLASS_COLORS, StormClass } from '@/db/schema';

export default function Dashboard() {
  const [events, setEvents] = useState<GeomagneticEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/events').then(r => r.json()).then(data => {
      setEvents(data);
      setLoading(false);
    });
  }, []);

  const totalEvents = events.length;
  const avgKp = events.length ? (events.reduce((s, e) => s + Number(e.kp_index), 0) / events.length).toFixed(1) : '—';
  const strongest = events.reduce((max, e) => Number(e.kp_index) > Number(max?.kp_index ?? 0) ? e : max, events[0]);
  const recent = events[0];

  const classCounts: Record<string, number> = { G1: 0, G2: 0, G3: 0, G4: 0, G5: 0 };
  events.forEach(e => { if (e.storm_classification) classCounts[e.storm_classification]++; });
  const maxCount = Math.max(...Object.values(classCounts), 1);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>

      {/* Hero */}
      <div className="animate-in" style={{ marginBottom: 48 }}>
        <p style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--primary)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
          ◈ SPACE WEATHER SCIENCE PLATFORM
        </p>
        <h1 style={{ fontFamily: 'var(--sans)', fontWeight: 800, fontSize: 'clamp(32px, 5vw, 56px)', lineHeight: 1.05, letterSpacing: '-0.03em', marginBottom: 16 }}>
          Geomagnetic Storm<br />
          <span style={{ color: 'var(--primary)' }}>
            Observatory
          </span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 500, lineHeight: 1.6 }}>
          Scientific registry of solar weather events, aurora phenomena, and their terrestrial impacts. Data from NOAA, ESA, and global observatory networks.
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Total Events', value: loading ? '...' : totalEvents, sub: 'in registry', delay: 'delay-1' },
          { label: 'Avg KP Index', value: loading ? '...' : avgKp, sub: 'all storms', delay: 'delay-2' },
          { label: 'Peak KP', value: loading ? '...' : strongest ? `${Number(strongest.kp_index).toFixed(1)}` : '—', sub: strongest?.storm_classification ?? '', delay: 'delay-3' },
          { label: 'Latest Event', value: loading ? '...' : recent ? new Date(recent.event_start_utc).getFullYear().toString() : '—', sub: recent?.event_name?.slice(0, 22) ?? '', delay: 'delay-4' },
        ].map(s => (
          <div key={s.label} className={`glass animate-in ${s.delay}`} style={{ padding: 24 }}>
            <p style={{ fontFamily: 'var(--sans)', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase' }}>{s.label}</p>
            <div className="stat-num" style={{ marginBottom: 4 }}>{s.value}</div>
            <p style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--text-muted)' }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Classification Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }}>
        <div className="glass animate-in delay-3" style={{ padding: 28 }}>
          <p style={{ fontFamily: 'var(--sans)', fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>Storm Classification Distribution</p>
          {(['G5','G4','G3','G2','G1'] as StormClass[]).map(g => (
            <div key={g} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span className={`badge badge-${g}`}>{g}</span>
                <span style={{ fontFamily: 'var(--sans)', fontSize: 14, fontWeight: 500, color: 'var(--text-muted)' }}>{classCounts[g]}</span>
              </div>
              <div className="kp-bar-track">
                <div className="kp-bar-fill" style={{ width: `${(classCounts[g] / maxCount) * 100}%`, background: STORM_CLASS_COLORS[g] }} />
              </div>
            </div>
          ))}
        </div>

        {/* Recent Events */}
        <div className="glass animate-in delay-4" style={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <p style={{ fontFamily: 'var(--sans)', fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Recent Events</p>
            <Link href="/events" className="btn-ghost" style={{ padding: '6px 12px', fontSize: 12 }}>View All</Link>
          </div>
          {loading ? (
            <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: 14 }}>Loading...</p>
          ) : events.slice(0, 5).map((e) => (
            <Link href={`/events/${e.event_id}`} key={e.event_id} style={{ textDecoration: 'none', display: 'block' }}>
              <div style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <div>
                  <p style={{ color: 'var(--text)', fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{e.event_name.length > 30 ? e.event_name.slice(0, 30) + '…' : e.event_name}</p>
                  <p style={{ fontFamily: 'var(--sans)', fontSize: 12, color: 'var(--text-muted)' }}>
                    {new Date(e.event_start_utc).toLocaleDateString('en-GB')} · KP {Number(e.kp_index).toFixed(1)}
                  </p>
                </div>
                {e.storm_classification && (
                  <span className={`badge badge-${e.storm_classification}`}>{e.storm_classification}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="glass animate-in delay-5" style={{ padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Log a New Storm Event</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Record geomagnetic storm data from your observatory readings.</p>
        </div>
        <Link href="/events/new" className="btn-primary">+ Log Event</Link>
      </div>
    </div>
  );
}
