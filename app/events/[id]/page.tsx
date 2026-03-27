'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { GeomagneticEvent, STORM_CLASS_COLORS, StormClass } from '@/db/schema';

function Row({ label, value, mono = true }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontFamily: mono ? 'var(--mono)' : 'var(--sans)', fontSize: 13, color: 'var(--text)', textAlign: 'right', maxWidth: '60%' }}>{value}</span>
    </div>
  );
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<GeomagneticEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/events/${id}`).then(r => r.json()).then(d => { setEvent(d); setLoading(false); });
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Permanently delete this event? This cannot be undone.')) return;
    setDeleting(true);
    await fetch(`/api/events/${id}`, { method: 'DELETE' });
    router.push('/events');
  };

  if (loading) return <div style={{ padding: 80, textAlign: 'center', fontFamily: 'var(--mono)', color: 'var(--text-muted)' }}>Loading…</div>;
  if (!event) return <div style={{ padding: 80, textAlign: 'center', fontFamily: 'var(--mono)', color: 'var(--red)' }}>Event not found.</div>;

  const kp = Number(event.kp_index);
  const kpColor = event.storm_classification ? STORM_CLASS_COLORS[event.storm_classification as StormClass] : 'var(--teal)';

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <Link href="/events" style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
          ← Back to Events
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div>
            {event.storm_classification && (
              <span className={`badge badge-${event.storm_classification}`} style={{ marginBottom: 12, display: 'inline-block' }}>
                {event.storm_classification} Storm
              </span>
            )}
            <h1 style={{ fontWeight: 800, fontSize: 'clamp(24px, 4vw, 40px)', letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: 8 }}>{event.event_name}</h1>
            <p style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-muted)' }}>
              Event ID #{event.event_id} · Logged {new Date(event.created_at).toLocaleDateString('en-GB')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
            <Link href={`/events/${id}/edit`} className="btn-primary">Edit Event</Link>
            <button className="btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>

      {/* KP Meter Hero */}
      <div className="glass" style={{ padding: 28, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 32 }}>
        <div style={{ textAlign: 'center', flexShrink: 0 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 64, fontWeight: 800, color: kpColor, lineHeight: 1 }}>{kp.toFixed(1)}</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 4 }}>KP Index</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>
            <span>G1 Minor</span><span>G2</span><span>G3 Strong</span><span>G4</span><span>G5 Extreme</span>
          </div>
          <div className="kp-bar-track" style={{ height: 16, borderRadius: 8 }}>
            <div className="kp-bar-fill" style={{ width: `${(kp / 9) * 100}%`, height: '100%', borderRadius: 8 }} />
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
            Dst: {event.dst_index_nt ?? '—'} nT ·
            Solar Wind: {event.solar_wind_speed_kmps ? `${event.solar_wind_speed_kmps} km/s` : '—'} ·
            IMF Bz: {event.bz_component_nt ? `${event.bz_component_nt} nT` : '—'}
          </div>
        </div>
      </div>

      {/* Data */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="glass" style={{ padding: 24 }}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 16 }}>Temporal Data</p>
          <Row label="Start (UTC)" value={new Date(event.event_start_utc).toUTCString()} />
          <Row label="Peak (UTC)" value={event.event_peak_utc ? new Date(event.event_peak_utc).toUTCString() : '—'} />
          <Row label="Duration" value={event.duration_hours ? `${event.duration_hours} hours` : '—'} />
          <Row label="Aurora Latitude" value={event.aurora_latitude_deg ? `${event.aurora_latitude_deg}°` : '—'} />
        </div>
        <div className="glass" style={{ padding: 24 }}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 16 }}>Impact Assessment</p>
          <Row label="Grid Impact" value={event.power_grid_impact ?? '—'} />
          <Row label="Solar Source" value={event.solar_source_type ?? '—'} />
          <Row label="Station" value={event.observation_station ?? '—'} />
          <Row label="Classification" value={event.storm_classification ? <span className={`badge badge-${event.storm_classification}`}>{event.storm_classification}</span> : '—'} mono={false} />
        </div>
      </div>

      {(event.satellite_anomalies || event.observer_notes) && (
        <div className="glass" style={{ padding: 24 }}>
          {event.satellite_anomalies && (
            <>
              <p style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 8 }}>Satellite Anomalies</p>
              <p style={{ fontSize: 14, color: 'var(--text)', marginBottom: 20, lineHeight: 1.6 }}>{event.satellite_anomalies}</p>
            </>
          )}
          {event.observer_notes && (
            <>
              <p style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 8 }}>Observer Notes</p>
              <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.7 }}>{event.observer_notes}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
