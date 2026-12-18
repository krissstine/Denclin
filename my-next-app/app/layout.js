import './globals.css';
import SiteNav from './SiteNav';

export const metadata = { title: 'Dental Clinic', description: 'Book your dental appointment online' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteNav />
        {children}
      </body>
    </html>
  );
}