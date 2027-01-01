export interface Vorfuehrung { muskeln: [string[], string[]]; pause(): boolean; langsam(): boolean; blick(w: number | 'drehen'): void }
export function zeigen(ziel: HTMLElement, id: string, takten: (text: string) => void): Promise<Vorfuehrung | null>;
export function stopp(): void;
