import EventForm from '@/components/EventForm';

export default function NewEventPage() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--teal)', letterSpacing: '0.15em', marginBottom: 8 }}>⊕ CREATE</p>
        <h1 style={{ fontWeight: 800, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 8 }}>Log Storm Event</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Record a new geomagnetic storm event. Storm classification is auto-suggested from KP index.
          Duration is auto-calculated when start and peak times are both set.
        </p>
      </div>
      <EventForm mode="create" />
    </div>
  );
}
