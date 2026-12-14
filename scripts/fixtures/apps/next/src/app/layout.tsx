import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../design-system/systems/workspace/fonts';
import './globals.css';
import { locale } from '../design-system/core/i18n/locale';
import { Toaster } from '../design-system/core/ui/toast/toaster';

export const metadata: Metadata = {
  title: 'fixture-next',
  description: 'Fixture cho install-smoke',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang={locale}>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
