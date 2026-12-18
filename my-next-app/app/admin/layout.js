'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/api';

const NAV = [
  { href: '/admin', label: 'Appointments', match: (p) => p === '/admin' },
  { href: '/admin/schedule', label: 'Schedule & closures', match: (p) => p.startsWith('/admin/schedule') },
  { href: '/admin/inbox', label: 'Inbox', match: (p) => p.startsWith('/admin/inbox') || p.startsWith('/admin/inquiry') },
  { href: '/admin/account', label: 'Account', match: (p) => p.startsWith('/admin/account') },
];

export default function AdminLayout({ children }) {
  const path = usePathname();
  const [user, setUser] = useState(null);

  const check = useCallback(() => { api('/staff/auth.php').then(setUser).catch(() => setUser(null)); }, []);
  useEffect(() => {
    check();
    window.addEventListener('staff-auth', check);
    return () => window.removeEventListener('staff-auth', check);
  }, [check]);

  async function logout() {
    try { await api('/staff/auth.php?action=logout'); } catch {}
    window.location.href = '/admin';
  }

  if (!user) return <>{children}</>;

  return (
    <div className="staff-shell">
      <aside className="staff-side">
        <div className="staff-brand">Dental Clinic<span>Staff dashboard</span></div>
        <nav aria-label="Staff">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={n.match(path) ? 'on' : ''} aria-current={n.match(path) ? 'page' : undefined}>{n.label}</Link>
          ))}
        </nav>
        <div className="staff-user">
          <div className="staff-name">{user.name}</div>
          <div className="muted">{user.role === 'admin' ? 'Administrator' : 'Receptionist'}</div>
          <button className="alt" onClick={logout}>Log out</button>
        </div>
      </aside>
      <div className="staff-content">{children}</div>
    </div>
  );
}