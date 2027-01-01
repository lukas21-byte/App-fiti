'use client';
import { ChevronLeft, X } from 'lucide-react';
import { Dialog as D } from 'radix-ui';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/format';
import { Button } from './button';
/* Am Kopf anfassen und nach unten ziehen schließt das Sheet. Ersetzt Vaul, das nicht mehr gepflegt wird. */
function useZiehen(zu: () => void) {
  const fach = useRef<HTMLDivElement>(null), z = useRef<{ y: number; t: number; d: number } | null>(null);
  const los = () => { const e = fach.current, s = z.current; z.current = null; if (!e || !s) return; if (s.d > 130 || (s.d > 24 && s.d / Math.max(1, performance.now() - s.t) > .55)) { e.style.setProperty('--zug', `${s.d}px`); e.style.transform = ''; zu(); } else { e.style.transition = 'transform .28s cubic-bezier(.22, 1, .36, 1)'; e.style.transform = ''; setTimeout(() => { e.style.transition = ''; }, 300); } };
  return { fach, griff: { onPointerDown: (e: PointerEvent<HTMLElement>) => { if ((e.target as HTMLElement).closest('button,input,a')) return; z.current = { y: e.clientY, t: performance.now(), d: 0 }; e.currentTarget.setPointerCapture(e.pointerId); }, onPointerMove: (e: PointerEvent) => { const s = z.current; if (!s || !fach.current) return; s.d = Math.max(0, e.clientY - s.y); fach.current.style.transform = `translateY(${s.d}px)`; }, onPointerUp: los, onPointerCancel: los } };
}
/* Bottom-Sheet auf Radix Dialog: Fokus, Escape und Screenreader sind damit erledigt */
export function Blatt({ offen, zu, zurueck, schluessel, titel, kopf, fuss, hoch, children }: { offen: boolean; zu: () => void; zurueck?: () => void; schluessel?: string | number; titel: string; kopf?: ReactNode; fuss?: ReactNode; hoch?: boolean; children: ReactNode }) {
  const { fach, griff } = useZiehen(zu);
  return <D.Root open={offen} onOpenChange={o => !o && zu()}><D.Portal><D.Overlay className="schleier fixed inset-0 z-40 bg-[#06101f]/55" />
    <D.Content ref={fach} aria-describedby={undefined} onOpenAutoFocus={e => e.preventDefault()} onInteractOutside={e => { if ((e.target as HTMLElement).closest('[data-sonner-toaster]')) e.preventDefault(); }} className={cn('auf-zu fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[calc(100dvh-var(--oben)-12px)] w-full max-w-[560px] flex-col rounded-t-[28px] bg-grund outline-none', hoch && 'h-[calc(100dvh-var(--oben)-12px)]')}>
      <div {...griff} className="shrink-0 touch-none px-5 pt-2"><div className="mx-auto h-[5px] w-10 rounded-full bg-linie" />
        <div className="flex min-h-14 items-center gap-2">{zurueck && <Button mass="rund" className="-ml-2 bg-flaeche" art="still" onClick={zurueck} aria-label="Zurück"><ChevronLeft /></Button>}<D.Title className="min-w-0 flex-1 text-[22px]">{titel}</D.Title><Button mass="rund" art="still" className="-mr-1 bg-flaeche" onClick={zu} aria-label="Schließen"><X /></Button></div>{kopf}</div>
      <div key={schluessel} className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-[calc(24px+var(--unten))]', zurueck && 'seite-rein')}>{children}</div>
      {fuss && <div className="shrink-0 border-t border-linie px-5 pt-3 pb-[calc(12px+max(var(--unten),8px))]">{fuss}</div>}
    </D.Content></D.Portal></D.Root>;
}
