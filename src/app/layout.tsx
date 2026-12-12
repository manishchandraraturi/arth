import type { Metadata } from 'next';
import {
  Inter_Tight,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
} from 'next/font/google';
import './globals.css';

const interTight = Inter_Tight({
  variable: '--font-sans',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: '--font-devanagari',
  subsets: ['devanagari'],
});

const notoKannada = Noto_Sans_Kannada({
  variable: '--font-kannada',
  subsets: ['kannada'],
});

export const metadata: Metadata = {
  title: "Arth — Know what you're signing.",
  description: "Know what you're signing.",
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${jetbrainsMono.variable} ${notoDevanagari.variable} ${notoKannada.variable} h-full antialiased`}
    >
      <body className="dots min-h-full flex flex-col bg-bg text-ink font-sans">
        {children}
      </body>
    </html>
  );
}
