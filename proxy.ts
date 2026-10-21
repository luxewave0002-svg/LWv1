import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// 多言語: /en/xxx /fr/xxx /de/xxx を /xxx へ内部転送し、言語を x-lw-locale ヘッダーで渡す。
// 管理画面(/admin)は日本語のみなので、言語付きURLで来たら言語なしのURLへ戻す。
//
// 言語の記憶: 言語付きURLを開くと Cookie(lw_locale) に保存する。次回、言語なしのURLを開いたとき
// Cookie が en/fr/de ならその言語のURLへ移す。日本語へ戻すときは切替リンクが Cookie を ja にする。
const LOCALE_COOKIE = 'lw_locale'
const COOKIE_OPTS = { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' as const }

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const m = pathname.match(/^\/(en|fr|de)(\/.*)?$/)

  if (!m) {
    // 言語なしのURL: 記憶した言語があればその言語のURLへ（ページ表示のGETのみ）
    const saved = request.cookies.get(LOCALE_COOKIE)?.value
    if ((request.method === 'GET' || request.method === 'HEAD') && (saved === 'en' || saved === 'fr' || saved === 'de')) {
      const url = request.nextUrl.clone()
      url.pathname = pathname === '/' ? `/${saved}` : `/${saved}${pathname}`
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  const locale = m[1]
  const rest = m[2] || '/'

  const url = request.nextUrl.clone()
  url.pathname = rest
  if (/^\/(admin|api)(\/|$)/.test(rest)) return NextResponse.redirect(url)

  const headers = new Headers(request.headers)
  headers.set('x-lw-locale', locale)
  const res = NextResponse.rewrite(url, { request: { headers } })
  res.cookies.set(LOCALE_COOKIE, locale, COOKIE_OPTS)
  return res
}

export const config = {
  // 言語付きURLと、言語なしのページURL（/api・/admin・/_next・ファイル拡張子付きは除く）
  matcher: ['/(en|fr|de)', '/(en|fr|de)/:path*', '/((?!api|admin|_next|.*\\..*).*)'],
}
