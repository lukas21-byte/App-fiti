import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';
const regeln = [...next, ...ts, { ignores: ['out/**', '.next/**', 'src/lib/drei/**', 'next-env.d.ts'] }, { rules: { '@next/next/no-img-element': 'off', 'react/no-unescaped-entities': 'off', 'jsx-a11y/alt-text': 'off' } }];
export default regeln;
