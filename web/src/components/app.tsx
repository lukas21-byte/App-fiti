'use client';
import { useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import { ausAdresse } from '@/lib/aktionen';
import { pfad } from '@/lib/format';
import { starten, useForm } from '@/lib/speicher';
import { TABS, uhrenLaden, useUI, type Tab } from '@/lib/ui';
import { Blaetter } from './blaetter';
import { Bro } from './bro';
import { Essen } from './essen';
import { Feier } from './feier';
import { Heute } from './heute';
import { Kueche } from './kueche';
import { Leiste } from './leiste';
import { Spieler } from './spieler';
import { Startbild } from './startbild';
import { Training } from './training';
import { UhrenLeiste, UhrenWaechter } from './uhren';
const SEITE: Record<Tab, () => React.ReactNode> = { heute: Heute, training: Training, essen: Essen, kueche: Kueche, bro: Bro };

/* Neue Version da? Direkt nach dem Öffnen still übernehmen, sonst fragen. Mitten im Training wird nie neu geladen. */
/* Beim Umstieg von der alten App (Speicher „form-v…“) kommt diese Seite schon frisch aus dem Netz. Dann wird ohne Neuladen gewechselt. */
function serviceWorker() {
  if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return; const t0 = Date.now(); let angetippt = false, neu = false; addEventListener('pointerdown', () => { angetippt = true; }, { once: true });
  const hatte = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (hatte && !neu) { neu = true; location.reload(); } });
  navigator.serviceWorker.register(pfad('sw.js')).then(r => {
    const bereit = async (w: ServiceWorker) => { if (!hatte) return; const los = () => w.postMessage({ type: 'SKIP_WAITING' }); if ((await caches.keys()).some(k => k.startsWith('form-'))) { neu = true; los(); return; } if (!angetippt && Date.now() - t0 < 8000) los(); else toast('Neue Version ist da', { duration: Infinity, action: { label: 'Laden', onClick: los } }); };
    if (r.waiting) bereit(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') bereit(w); }); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
}
function Aussehen() { const look = useForm(f => f.s.look ?? 'system'); useEffect(() => { const q = matchMedia('(prefers-color-scheme: dark)'), setze = () => { const d = look === 'dunkel' || (look === 'system' && q.matches); document.documentElement.classList.toggle('dunkel', d); document.querySelectorAll('meta[name=theme-color]').forEach(m => m.setAttribute('content', d ? '#0a1424' : '#ffffff')); }; setze(); try { localStorage.setItem('form_look', look); } catch {} q.addEventListener('change', setze); return () => q.removeEventListener('change', setze); }, [look]); return null; }
export function App() {
  const bereit = useForm(f => f.bereit), fehler = useForm(f => f.speicherFehler), frisch = useForm(f => f.bereit && f.s.zitatTag !== f.heute), tab = useUI(u => u.tab), Seite = SEITE[tab];
  useEffect(() => { const h = location.hash.slice(1); if ((TABS as readonly string[]).includes(h)) useUI.setState({ tab: h as Tab }); starten(); uhrenLaden(); ausAdresse(); serviceWorker(); }, []);
  useEffect(() => { if (fehler) toast('Speichern klappt nicht. Mach ein Backup in den Einstellungen.', { duration: 10000 }); }, [fehler]);
  return <><Aussehen /><div className="statusband" data-tab={tab} aria-hidden="true" />
    {bereit ? <><main className="mx-auto max-w-[560px]"><Seite key={tab} /></main><Leiste /><Spieler /><Blaetter /><Feier /><UhrenWaechter /><UhrenLeiste />{frisch && <Startbild />}</> : <Skelett />}
    <Toaster position="top-center" offset={{ top: 'calc(var(--oben) + 10px)' }} mobileOffset={{ top: 'calc(var(--oben) + 10px)' }} toastOptions={{ duration: 3200, classNames: { toast: '!rounded-[18px] !border-0 !bg-text !text-grund !font-sans !text-[15px] !font-semibold !shadow-[0_10px_30px_rgba(6,16,31,.28)]', actionButton: '!h-9 !rounded-xl !bg-akzent !px-3.5 !text-[14px] !font-bold !text-auf-akzent' } }} />
  </>;
}
/* Steht im HTML, bevor die Daten vom Handy gelesen sind */
function Skelett() { return <div className="flex h-dvh flex-col" aria-busy="true"><div className="flex-1 bg-wand px-5 pt-[calc(var(--oben)+62px)]"><div className="h-12 w-52 rounded-xl bg-text/8" /><div className="mt-4 h-2.5 rounded-full bg-text/8" /></div><div className="grid gap-4 px-5 pt-4 pb-[calc(var(--leiste)+14px)]"><div className="grid grid-cols-5 justify-items-center">{[0, 1, 2, 3, 4].map(i => <span key={i} className="size-14 rounded-full bg-flaeche" />)}</div><div className="mt-5 h-16 rounded-[20px] bg-flaeche" /></div></div>; }
