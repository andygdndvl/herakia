import localFont from 'next/font/local';

// Polices servies depuis le site (sous-ensemble latin, fichiers variables de Google Fonts) :
// le chargement depuis Google au moment du build échouait par intermittence (adresse de fichier
// sans extension renvoyée pour JetBrains Mono, que Next 14 ne sait pas lire).
export const syne = localFont({
  src: './syne-latin.woff2',
  weight: '400 800',
  variable: '--font-syne',
  display: 'swap',
});

export const dmSans = localFont({
  src: './dm-sans-latin.woff2',
  weight: '400 700',
  variable: '--font-dm-sans',
  display: 'swap',
});

export const jetbrainsMono = localFont({
  src: './jetbrains-mono-latin.woff2',
  weight: '400 700',
  variable: '--font-jetbrains',
  display: 'swap',
});
