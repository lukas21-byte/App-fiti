import type { NextConfig } from 'next';

/* Statische Web-App ohne Server: liegt auf GitHub Pages unter /App-fiti */
export const BASIS = process.env.BASIS ?? '/App-fiti';

const config: NextConfig = {
  output: 'export',
  basePath: BASIS || undefined,
  env: { NEXT_PUBLIC_BASIS: BASIS },
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false
};
export default config;
