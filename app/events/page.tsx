'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GeomagneticEvent, StormClass } from '@/db/schema';

export default function EventsPage() {
  const [events, setEvents] = useState<GeomagneticEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/events').then(r => r.json()).then(d => { setEvents(d); setLoading(false); });
  }, []);

  const filtered = filter === 'all' ? events : events.filter(e => e.storm_classification === filter);

  const handleDelete = async (id: number) => {
    if (!confirm('Permanently delete this event record?')) return;
    setDeleting(id);
    await fetch(`/api/events/${id}`, { method: 'DELETE' });
    setEvents(prev => prev.filter(e => e.event_id !== id));
    setDeleting(null);
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--teal)', letterSpacing: '0.15em', marginBottom: 8 }}>◉ EVENT REGISTRY</p>
          <h1 style={{ fontWeight: 800, fontSize: 36, letterSpacing: '-0.02em' }}>All Storm Events</h1>
        </div>
        <Link href="/events/new" className="btn-primary">⊕ Log New Event</Link>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {['all', 'G1', 'G2', 'G3', 'G4', 'G5'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.08em',
              padding: '6px 16px', borderRadius: 20, cursor: 'pointer', border: '1px solid',
              background: filter === f ? (f === 'all' ? 'rgba(0,245,212,0.15)' : `rgba(0,0,0,0.2)`) : 'transparent',
              borderColor: filter === f ? 'var(--teal)' : 'var(--border)',
              color: filter === f ? 'var(--teal)' : 'var(--text-muted)',
              transition: 'all 0.15s',
            }}>
            {f === 'all' ? 'All Events' : f}
          </button>
        ))}
        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center', marginLeft: 'auto' }}>
          {filtered.length} event{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="glass">
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--mono)', color: 'var(--text-muted)' }}>Loading events…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--mono)', color: 'var(--text-muted)' }}>No events found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>Date (UTC)</th>
                  <th>KP</th>
                  <th>Dst (nT)</th>
                  <th>Class</th>
                  <th>Grid Impact</th>
                  <th>Source</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.event_id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{e.event_name}</div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)' }}>{e.observation_station ?? '—'}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(e.event_start_utc).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--teal)' }}>{Number(e.kp_index).toFixed(1)}</div>
                      <div className="kp-bar-track" style={{ width: 48, marginTop: 4 }}>
                        <div className="kp-bar-fill" style={{ width: `${(Number(e.kp_index) / 9) * 100}%` }} />
                      </div>
                    </td>
                    <td style={{ color: Number(e.dst_index_nt ?? 0) < -200 ? 'var(--g5)' : 'var(--text)' }}>{e.dst_index_nt ?? '—'}</td>
                    <td>{e.storm_classification ? <span className={`badge badge-${e.storm_classification as StormClass}`}>{e.storm_classification}</span> : '—'}</td>
                    <td>{e.power_grid_impact ?? '—'}</td>
                    <td>{e.solar_source_type ?? '—'}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <Link href={`/events/${e.event_id}`} style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--teal)', textDecoration: 'none', marginRight: 12 }}>View</Link>
                      <Link href={`/events/${e.event_id}/edit`} style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', textDecoration: 'none', marginRight: 12 }}>Edit</Link>
                      <button onClick={() => handleDelete(e.event_id)}
                        disabled={deleting === e.event_id}
                        style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}>
                        {deleting === e.event_id ? '…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
