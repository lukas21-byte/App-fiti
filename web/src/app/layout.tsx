import type { Metadata, Viewport } from 'next';
import { pfad } from '@/lib/format';
import './schriften.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'FORM.', description: 'Training, Essen und Küche in einer App.', manifest: pfad('manifest.webmanifest'), icons: { icon: pfad('icons/icon-192.png'), apple: pfad('icons/icon-180.png') },
  appleWebApp: { capable: true, title: 'FORM.', statusBarStyle: 'black-translucent' }, other: { 'mobile-web-app-capable': 'yes' }, formatDetection: { telephone: false }, robots: { index: false }
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ffffff' }, { media: '(prefers-color-scheme: dark)', color: '#0a1424' }] };
/* Dunkel oder hell steht fest, bevor das erste Bild erscheint */
const look = `try{var l=localStorage.getItem('form_look')||'system';if(l==='dunkel'||l==='system'&&matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.classList.add('dunkel')}catch(e){}`;
const csp = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' https://world.openfoodfacts.org https://search.openfoodfacts.org; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="de" suppressHydrationWarning><head>{process.env.NODE_ENV === 'production' && <meta httpEquiv="Content-Security-Policy" content={csp} />}<script dangerouslySetInnerHTML={{ __html: look }} /></head><body>{children}</body></html>;
}
