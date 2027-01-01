'use client';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/format';

const stil = cva('inline-flex shrink-0 items-center justify-center gap-2 text-center font-bold disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0', {
  variants: {
    art: {
      haupt: 'taste bg-akzent text-auf-akzent [--kante:var(--akzent-kante)]',
      zweit: 'taste bg-flaeche text-text [--kante:var(--linie)]',
      gut: 'taste bg-gruen-hell text-gruen [--kante:var(--gruen-kante)]',
      dunkel: 'druck bg-text text-grund',
      still: 'druck text-text',
      weg: 'druck text-rot'
    },
    mass: { gross: 'min-h-16 w-full rounded-[20px] px-5 font-halle text-[19px] font-normal', normal: 'min-h-13 rounded-2xl px-5 text-[17px]', klein: 'min-h-11 rounded-[14px] px-4 text-[15px]', rund: 'size-11 rounded-full [&_svg]:size-[22px]' }
  },
  defaultVariants: { art: 'zweit', mass: 'normal' }
});
export function Button({ className, art, mass, asChild, ...p }: ComponentProps<'button'> & VariantProps<typeof stil> & { asChild?: boolean }) { const C = asChild ? Slot.Root : 'button'; return <C type={asChild ? undefined : 'button'} className={cn(stil({ art, mass }), className)} {...p} />; }
