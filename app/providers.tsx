'use client'

import { SessionProvider } from 'next-auth/react'
import { LangSwitcher, LocaleProvider } from '@/lib/i18n/client'
import type { Locale } from '@/lib/i18n/config'

export function Providers({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  return (
    <LocaleProvider locale={locale}>
      <SessionProvider>{children}</SessionProvider>
      <LangSwitcher />
    </LocaleProvider>
  )
}
