/* Baut den Service Worker nach dem Next-Export (npm run build). Große Bilder der Küche und der Figur kommen erst beim Ansehen dazu. */
export default {
  swSrc: 'src/sw.ts', swDest: 'out/sw.js', globDirectory: 'out', maximumFileSizeToCacheInBytes: 3_000_000,
  globPatterns: ['index.html', 'manifest.webmanifest', '_next/static/**/*.{js,css,woff2}', 'icons/icon-192.png', 'img/icons/{apfel,flasche,fryer,hantel,schuh,scoop,teller,zucker,kopf-*}.webp', 'img/dinge/*.webp', 'img/uebungen/*.webp', 'img/gross/*.webp', 'data/figur.bin']
};
