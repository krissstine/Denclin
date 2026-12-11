import './globals.css';
import Link from 'next/link';
export const metadata = { title: 'Dental Clinic', description: 'Book your dental appointment online' };
export default function RootLayout({ children }) {
  return (
    <html lang="en"><body>
      <nav><b>🦷 Dental Clinic</b><Link href="/">Book</Link><Link href="/track">Track</Link><Link href="/contact">Contact</Link><Link href="/inquiry">My inquiry</Link><Link href="/admin">Staff</Link></nav>
      {children}
    </body></html>
  );
}