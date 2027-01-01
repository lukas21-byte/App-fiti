import { addDays, differenceInCalendarDays, format, getDayOfYear, getISODay, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

/* Ein Tag ist immer "2027-01-01" in der Zeit des Handys, nie ein UTC-Zeitpunkt. */
export const tag = (o = 0, basis?: string) => format(addDays(basis ? parseISO(basis) : new Date(), o), 'yyyy-MM-dd');
export const wochentag = (d: string) => getISODay(parseISO(d)) - 1; /* 0 = Montag */
export const montag = (d: string) => tag(-wochentag(d), d);
export const datum = (d: string, f = 'EEEE, d. MMMM') => format(parseISO(d), f, { locale: de });
export const tageZwischen = (a: string, b: string) => differenceInCalendarDays(parseISO(b), parseISO(a));
export const jahrestag = (d: string) => getDayOfYear(parseISO(d));
export const relativ = (d: string, heute: string) => ({ 0: 'Heute', 1: 'Gestern', [-1]: 'Morgen' })[tageZwischen(d, heute)] ?? datum(d, 'EEE, d. MMM');
