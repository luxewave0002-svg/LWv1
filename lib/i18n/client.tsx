'use client'

// クライアントコンポーネント用: 言語の取得・翻訳・パス変換・切替リンク。
import { createContext, useCallback, useContext, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import {
  DATE_LOCALES, LOCALES, LOCALE_LABELS, localizePath, splitLocalePath, translate, type Locale,
} from './config'

const LocaleContext = createContext<Locale>('ja')

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

export function useLocale(): Locale {
  return useContext(LocaleContext)
}

/** 翻訳関数 t('日本語の原文', { 置換: 値 }) */
export function useT() {
  const locale = useLocale()
  return useCallback(
    (ja: string, vars?: Record<string, string | number>) => translate(locale, ja, vars),
    [locale],
  )
}

/** 言語を引き継いだパスを返す関数 lp('/partner') → '/fr/partner' */
export function useLP() {
  const locale = useLocale()
  return useCallback((path: string) => localizePath(locale, path), [locale])
}

/** toLocaleDateString 等に渡すロケール文字列 */
export function useDateLocale(): string {
  return DATE_LOCALES[useLocale()]
}

function subscribeUrl(cb: () => void) {
  window.addEventListener('popstate', cb)
  return () => window.removeEventListener('popstate', cb)
}
const getUrl = () => window.location.pathname + window.location.search + window.location.hash
const getServerUrl = () => ''

/** 画面左下の「JP | EN | FR | DE」切替リンク（押したときだけ切り替わる。自動切替はしない） */
export function LangSwitcher() {
  const locale = useLocale()
  const pathname = usePathname()
  const items: Locale[] = ['ja', ...LOCALES]
  // 現在のURL（パス＋検索条件）。サーバー描画時は空文字（ハイドレーション不一致を避ける）→ 描画後に実URLへ
  const url = useSyncExternalStore(subscribeUrl, getUrl, getServerUrl)
  const hrefFor = (target: Locale) => {
    if (!url) return '#'
    const m = url.match(/^([^?#]*)(.*)$/)
    return localizePath(target, splitLocalePath(m![1]).rest) + m![2]
  }
  if (pathname?.startsWith('/admin')) return null // 管理画面は日本語のみ
  return (
    <>
    {/* スマホ幅では下部ナビ（パートナー画面など）と重ならないよう少し上げる */}
    <style>{'@media (max-width: 767px){#lw-lang-switch{bottom:72px !important}}'}</style>
    <nav
      id="lw-lang-switch"
      aria-label="Language"
      style={{
        position: 'fixed', left: 8, bottom: 8, zIndex: 2147483000, display: 'flex', gap: 8,
        fontSize: 11, lineHeight: 1, letterSpacing: '0.12em', background: 'rgba(0,0,0,.55)',
        border: '1px solid rgba(255,255,255,.25)', borderRadius: 999, padding: '6px 10px',
      }}
    >
      {items.map((l, i) => (
        <span key={l} style={{ display: 'inline-flex', gap: 8 }}>
          {i > 0 && <span style={{ color: '#6b7280' }}>|</span>}
          {l === locale ? (
            <span style={{ color: '#fff' }}>{LOCALE_LABELS[l]}</span>
          ) : (
            // 全画面の再読込で確実に言語を切り替える（クライアント遷移ではなく通常のリンク）
            // 押した言語を Cookie に記憶（次回、言語なしURLを開いたときにその言語へ移す。JPを押すと記憶を解除）
            <a
              href={hrefFor(l)}
              onClick={() => { document.cookie = `lw_locale=${l}; path=/; max-age=31536000; samesite=lax` }}
              style={{ color: '#9ca3af', textDecoration: 'none' }}
            >{LOCALE_LABELS[l]}</a>
          )}
        </span>
      ))}
    </nav>
    </>
  )
}
