'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function SiteNav() {
  const path = usePathname();
  if (path.startsWith('/admin')) return null;   // staff area has its own sidebar
  return (
    <nav className="site-nav" aria-label="Main">
      <Link href="/" className="brand">Dental Clinic</Link>
      <div className="links">
        <Link href="/book">Book</Link>
        <Link href="/track">Track</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/inquiry">My inquiry</Link>
      </div>
    </nav>
  );
}