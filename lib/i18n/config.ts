// 多言語（/en /fr /de）の共通設定。サーバー・クライアント両方から使える（React非依存）。
// 日本語は既定言語でURLに接頭辞なし。キーは日本語の原文（辞書は dict-*.ts）。
import { dictEn } from './dict-en'
import { dictFr } from './dict-fr'
import { dictDe } from './dict-de'

export const LOCALES = ['en', 'fr', 'de'] as const
export type Locale = 'ja' | (typeof LOCALES)[number]

/** 切替リンクの表示名（日本語＝JP） */
export const LOCALE_LABELS: Record<Locale, string> = { ja: 'JP', en: 'EN', fr: 'FR', de: 'DE' }

/** 日付表示用のロケール */
export const DATE_LOCALES: Record<Locale, string> = { ja: 'ja-JP', en: 'en-GB', fr: 'fr-FR', de: 'de-DE' }

const DICTS: Record<Exclude<Locale, 'ja'>, Record<string, string>> = { en: dictEn, fr: dictFr, de: dictDe }

export function isLocale(v: string | null | undefined): v is Locale {
  return v === 'ja' || (LOCALES as readonly string[]).includes(v ?? '')
}

/** URLパスの先頭にある言語コードを取り出す。例: "/fr/login" → { locale: 'fr', rest: '/login' } */
export function splitLocalePath(pathname: string): { locale: Locale; rest: string } {
  const m = pathname.match(/^\/(en|fr|de)(\/.*)?$/)
  if (!m) return { locale: 'ja', rest: pathname || '/' }
  return { locale: m[1] as Locale, rest: m[2] || '/' }
}

/** 言語に応じたパスにする。管理画面(/admin)・API(/api)は常に日本語のままで接頭辞を付けない */
export function localizePath(locale: Locale, path: string): string {
  if (locale === 'ja' || !path.startsWith('/') || path.startsWith('//')) return path
  if (/^\/(admin|api)(\/|\?|#|$)/.test(path)) return path
  return `/${locale}${path === '/' ? '' : path}`
}

/** 日本語の原文を各言語に変換する。辞書に無ければ原文のまま。{name} 形式のプレースホルダを置換 */
export function translate(locale: Locale, ja: string, vars?: Record<string, string | number>): string {
  let s = locale === 'ja' ? ja : (DICTS[locale][ja] ?? ja)
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
  return s
}
