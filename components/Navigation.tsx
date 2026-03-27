'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/',          label: 'Dashboard',  icon: '◈' },
  { href: '/events',    label: 'Events',     icon: '◉' },
  { href: '/events/new',label: 'Log Event',  icon: '⊕' },
  { href: '/reports',   label: 'Reports',    icon: '◧' },
];

export default function Navigation() {
  const path = usePathname();
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      borderBottom: '1px solid var(--border)',
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', height: 60, gap: 8, justifyContent: 'space-between' }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'var(--primary-dim)',
            color: 'var(--primary)',
            border: '1px solid var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
          }}>☀</div>
          <span style={{ fontFamily: 'var(--sans)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em', color: 'var(--text)' }}>
            AURORA<span style={{ color: 'var(--primary)' }}>OBS</span>
          </span>
        </div>

        {/* Links */}
        <div style={{ display: 'flex', gap: 4 }}>
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`nav-link ${path === l.href ? 'active' : ''}`}
            >
              <span>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
        </div>

        {/* Live indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--sans)', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
          CONNECTED
        </div>
      </div>
    </nav>
  );
}
