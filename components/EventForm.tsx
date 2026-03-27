'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GeomagneticEvent, STORM_CLASSES, GRID_IMPACTS, SOLAR_SOURCES, STORM_CLASS_COLORS, StormClass } from '@/db/schema';

interface Props {
  initialData?: GeomagneticEvent;
  mode: 'create' | 'edit';
}

function toDatetimeLocal(val: string | null | undefined): string {
  if (!val) return '';
  try { return new Date(val).toISOString().slice(0, 16); } catch { return ''; }
}

export default function EventForm({ initialData, mode }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stations, setStations] = useState<string[]>([]);

  const [form, setForm] = useState({
    event_name: initialData?.event_name ?? '',
    kp_index: String(initialData?.kp_index ?? '5.0'),
    dst_index_nt: String(initialData?.dst_index_nt ?? ''),
    solar_wind_speed_kmps: String(initialData?.solar_wind_speed_kmps ?? ''),
    bz_component_nt: String(initialData?.bz_component_nt ?? ''),
    event_start_utc: toDatetimeLocal(initialData?.event_start_utc),
    event_peak_utc: toDatetimeLocal(initialData?.event_peak_utc),
    duration_hours: String(initialData?.duration_hours ?? ''),
    aurora_latitude_deg: String(initialData?.aurora_latitude_deg ?? ''),
    storm_classification: initialData?.storm_classification ?? '',
    power_grid_impact: initialData?.power_grid_impact ?? '',
    satellite_anomalies: initialData?.satellite_anomalies ?? '',
    solar_source_type: initialData?.solar_source_type ?? '',
    observation_station: initialData?.observation_station ?? '',
    observer_notes: initialData?.observer_notes ?? '',
  });

  // Fetch stations from DB for autocomplete
  useEffect(() => {
    fetch('/api/events/stations').then(r => r.json()).then(setStations).catch(() => {});
  }, []);

  // Auto-calculate duration when both start and peak are set
  useEffect(() => {
    if (form.event_start_utc && form.event_peak_utc) {
      const start = new Date(form.event_start_utc).getTime();
      const peak = new Date(form.event_peak_utc).getTime();
      if (peak > start) {
        const hrs = ((peak - start) / 3_600_000).toFixed(1);
        setForm(f => ({ ...f, duration_hours: hrs }));
      }
    }
  }, [form.event_start_utc, form.event_peak_utc]);

  // Auto-suggest storm classification based on KP index
  useEffect(() => {
    const kp = parseFloat(form.kp_index);
    if (!isNaN(kp) && !form.storm_classification) {
      const cls = kp >= 8 ? 'G5' : kp >= 7 ? 'G4' : kp >= 6 ? 'G3' : kp >= 5 ? 'G2' : 'G1';
      setForm(f => ({ ...f, storm_classification: cls }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.kp_index]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const body = {
        ...form,
        kp_index: parseFloat(form.kp_index),
        dst_index_nt: form.dst_index_nt ? parseInt(form.dst_index_nt) : null,
        solar_wind_speed_kmps: form.solar_wind_speed_kmps ? parseFloat(form.solar_wind_speed_kmps) : null,
        bz_component_nt: form.bz_component_nt ? parseFloat(form.bz_component_nt) : null,
        duration_hours: form.duration_hours ? parseFloat(form.duration_hours) : null,
        aurora_latitude_deg: form.aurora_latitude_deg ? parseFloat(form.aurora_latitude_deg) : null,
        event_peak_utc: form.event_peak_utc || null,
        storm_classification: form.storm_classification || null,
        power_grid_impact: form.power_grid_impact || null,
        satellite_anomalies: form.satellite_anomalies || null,
        solar_source_type: form.solar_source_type || null,
        observation_station: form.observation_station || null,
        observer_notes: form.observer_notes || null,
      };
      const url = mode === 'create' ? '/api/events' : `/api/events/${initialData?.event_id}`;
      const method = mode === 'create' ? 'POST' : 'PUT';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      router.push(`/events/${data.event_id}`);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  const kpNum = parseFloat(form.kp_index) || 0;
  const kpColor = kpNum >= 8 ? STORM_CLASS_COLORS['G5'] : kpNum >= 7 ? STORM_CLASS_COLORS['G4'] : kpNum >= 6 ? STORM_CLASS_COLORS['G3'] : kpNum >= 5 ? STORM_CLASS_COLORS['G2'] : STORM_CLASS_COLORS['G1'];

  return (
    <form onSubmit={handleSubmit}>
      {/* KP Index hero control */}
      <div className="glass" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
          <div>
            <label className="form-label">KP Index (Planetary K-Index) *</label>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 48, fontWeight: 700, color: kpColor, lineHeight: 1 }}>
              {Number(form.kp_index).toFixed(1)}
            </div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              {kpNum >= 8 ? 'EXTREME — G5 Superstorm' : kpNum >= 7 ? 'SEVERE — G4 Storm' : kpNum >= 6 ? 'STRONG — G3 Storm' : kpNum >= 5 ? 'MODERATE — G2 Storm' : 'MINOR — G1 Storm'}
            </div>
          </div>
          {form.storm_classification && (
            <span className={`badge badge-${form.storm_classification}`} style={{ fontSize: 16, padding: '8px 20px' }}>
              {form.storm_classification}
            </span>
          )}
        </div>
        <input type="range" min="0" max="9" step="0.1"
          value={form.kp_index}
          onChange={e => set('kp_index', e.target.value)} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
          {['0','1','2','3','4','5','6','7','8','9'].map(n => <span key={n}>{n}</span>)}
        </div>
      </div>

      {/* Main fields */}
      <div className="glass" style={{ padding: 28, marginBottom: 20 }}>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 20 }}>▸ Event Identification</p>
        <div style={{ display: 'grid', gap: 16 }}>
          <div>
            <label className="form-label">Event Name *</label>
            <input className="glass-input" required value={form.event_name}
              placeholder="e.g. Halloween Superstorm 2003"
              onChange={e => set('event_name', e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label className="form-label">Event Start (UTC) *</label>
              <input type="datetime-local" className="glass-input" required
                value={form.event_start_utc}
                onChange={e => set('event_start_utc', e.target.value)} />
            </div>
            <div>
              <label className="form-label">Event Peak (UTC)</label>
              <input type="datetime-local" className="glass-input"
                value={form.event_peak_utc}
                onChange={e => set('event_peak_utc', e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div>
              <label className="form-label">Duration (hours) — auto-calculated</label>
              <input type="number" step="0.1" className="glass-input"
                value={form.duration_hours} placeholder="e.g. 36.0"
                onChange={e => set('duration_hours', e.target.value)} />
            </div>
            <div>
              <label className="form-label">Storm Classification</label>
              <select className="glass-input" value={form.storm_classification}
                onChange={e => set('storm_classification', e.target.value)}
                style={{ cursor: 'pointer' }}>
                <option value="">— auto-suggested —</option>
                {STORM_CLASSES.map(c => <option key={c} value={c}>{c} — {c === 'G1' ? 'Minor' : c === 'G2' ? 'Moderate' : c === 'G3' ? 'Strong' : c === 'G4' ? 'Severe' : 'Extreme'}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Aurora Latitude (°)</label>
              <input type="number" step="0.1" className="glass-input"
                value={form.aurora_latitude_deg} placeholder="e.g. 45.0"
                onChange={e => set('aurora_latitude_deg', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      {/* Solar data */}
      <div className="glass" style={{ padding: 28, marginBottom: 20 }}>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 20 }}>▸ Solar Wind & IMF Parameters</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <div>
            <label className="form-label">Dst Index (nT)</label>
            <input type="number" className="glass-input"
              value={form.dst_index_nt} placeholder="e.g. -383"
              onChange={e => set('dst_index_nt', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Solar Wind Speed (km/s)</label>
            <input type="number" step="0.1" className="glass-input"
              value={form.solar_wind_speed_kmps} placeholder="e.g. 800.0"
              onChange={e => set('solar_wind_speed_kmps', e.target.value)} />
          </div>
          <div>
            <label className="form-label">IMF Bz Component (nT)</label>
            <input type="number" step="0.1" className="glass-input"
              value={form.bz_component_nt} placeholder="e.g. -49.0"
              onChange={e => set('bz_component_nt', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Solar Source Type</label>
            {/* Autofill with datalist */}
            <input list="solar-sources" className="glass-input"
              value={form.solar_source_type} placeholder="Type or select…"
              onChange={e => set('solar_source_type', e.target.value)} />
            <datalist id="solar-sources">
              {SOLAR_SOURCES.map(s => <option key={s} value={s} />)}
            </datalist>
          </div>
          <div>
            <label className="form-label">Power Grid Impact</label>
            <input list="grid-impacts" className="glass-input"
              value={form.power_grid_impact} placeholder="Type or select…"
              onChange={e => set('power_grid_impact', e.target.value)} />
            <datalist id="grid-impacts">
              {GRID_IMPACTS.map(g => <option key={g} value={g} />)}
            </datalist>
          </div>
          <div>
            <label className="form-label">Observation Station</label>
            {/* DB-backed autofill */}
            <input list="stations" className="glass-input"
              value={form.observation_station} placeholder="Type or select from DB…"
              onChange={e => set('observation_station', e.target.value)} />
            <datalist id="stations">
              {stations.map(s => <option key={s} value={s} />)}
            </datalist>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="glass" style={{ padding: 28, marginBottom: 24 }}>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 20 }}>▸ Observations & Anomalies</p>
        <div style={{ display: 'grid', gap: 16 }}>
          <div>
            <label className="form-label">Satellite Anomalies</label>
            <input className="glass-input"
              value={form.satellite_anomalies} placeholder="e.g. GPS outages, LEO satellite upsets…"
              onChange={e => set('satellite_anomalies', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Observer Notes</label>
            <textarea className="glass-input" rows={4}
              value={form.observer_notes} placeholder="Additional scientific observations, context, and historical notes…"
              onChange={e => set('observer_notes', e.target.value)}
              style={{ resize: 'vertical' }} />
          </div>
        </div>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,35,60,0.1)', border: '1px solid rgba(239,35,60,0.3)', borderRadius: 10, padding: '12px 16px', marginBottom: 16, fontFamily: 'var(--mono)', fontSize: 12, color: '#ef233c' }}>
          ✕ {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12 }}>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving…' : mode === 'create' ? '⊕ Log Storm Event' : '✓ Save Changes'}
        </button>
        <button type="button" className="btn-ghost" onClick={() => router.back()}>Cancel</button>
      </div>
    </form>
  );
}
