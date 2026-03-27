'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import EventForm from '@/components/EventForm';
import { GeomagneticEvent } from '@/db/schema';
import Link from 'next/link';

export default function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<GeomagneticEvent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/events/${id}`).then(r => r.json()).then(d => { setEvent(d); setLoading(false); });
  }, [id]);

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <Link href={`/events/${id}`} style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
          ← Back to Event
        </Link>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--amber)', letterSpacing: '0.15em', marginBottom: 8 }}>✎ EDIT</p>
        <h1 style={{ fontWeight: 800, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 8 }}>
          {loading ? 'Loading…' : event?.event_name}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Modify the event record below. All changes are saved immediately to the database.</p>
      </div>
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, fontFamily: 'var(--mono)', color: 'var(--text-muted)' }}>Loading event data…</div>
      ) : event ? (
        <EventForm mode="edit" initialData={event} />
      ) : (
        <div style={{ textAlign: 'center', padding: 60, fontFamily: 'var(--mono)', color: 'var(--red)' }}>Event not found.</div>
      )}
    </div>
  );
}
