'use client';
import { useForm } from './speicher';
/* Kleine Töne und ein Tick in der Hand. Alles entsteht im Gerät, es wird nichts geladen. */
let ctx: AudioContext | undefined, schalter: HTMLLabelElement | undefined;
function audio() { ctx ??= new (window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)(); if (ctx.state === 'suspended') void ctx.resume(); return ctx; }
function note(f: number, a: number, d: number, von = f, form: OscillatorType = 'triangle', laut = .11) { const c = audio(), t = c.currentTime + a, o = c.createOscillator(), v = c.createGain(); o.type = form; o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(f, t + d * .6); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(laut, t + .008); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v).connect(c.destination); o.start(t); o.stop(t + d + .02); }
const KLANG = {
  tipp: () => note(880, 0, .045, 700, 'sine', .05), satz: () => { note(620, 0, .09, 310); note(930, .07, .12); }, boing: () => note(90, 0, .28, 260, 'sine', .2),
  fertig: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .11, i === 3 ? .5 : .16)), pause: () => [0, .22, .44].forEach(t => note(880, t, .18, 880, 'sine', .22))
};
export function ton(k: keyof typeof KLANG) { if (useForm.getState().s.tonAus && k !== 'pause') return; try { KLANG[k](); } catch {} }
/* Android vibriert, neuere iPhones ticken beim Umlegen eines unsichtbaren Schalters */
export function tick(ms = 10) {
  try { if (navigator.vibrate?.(ms)) return; if (!schalter) { schalter = document.createElement('label'); schalter.ariaHidden = 'true'; schalter.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none'; const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; schalter.append(i); document.body.append(schalter); } schalter.click(); } catch {}
}
